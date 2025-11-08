import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { db } from "../db";
import { miningSessions, xnrtWallets } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { updateAchievementProgress } from "../controllers/achievements.controller";

const router = Router();

// Constants
const MINING_DURATION_HOURS = 3;
const BASE_REWARD = 5; // 5 XNRT base reward
const AD_BOOST_PERCENT = 10; // 10% boost for watching ads

// POST /api/mining/start - Start 3-hour mining session
router.post(
  "/mining/start",
  authenticateToken,
  requirePermission(PERMISSIONS.START_MINING),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Check if user already has an active mining session
      const [activeMining] = await db
        .select()
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, "active"),
          ),
        );

      if (activeMining) {
        const timeRemaining = Math.max(
          0,
          activeMining.endTime.getTime() - Date.now(),
        );
        return res.status(400).json({
          error: "Mining session already active",
          timeRemaining: Math.ceil(timeRemaining / 1000), // seconds
        });
      }

      // Create new mining session
      const startTime = new Date();
      const endTime = new Date(
        startTime.getTime() + MINING_DURATION_HOURS * 60 * 60 * 1000,
      );

      const [miningSession] = await db
        .insert(miningSessions)
        .values({
          userId,
          startTime,
          endTime,
          baseReward: BASE_REWARD,
          adBoostPercent: 0,
          totalReward: BASE_REWARD,
          status: "active",
        })
        .returning();

      res.json({
        message: "Mining session started successfully",
        session: {
          id: miningSession.id,
          startTime: miningSession.startTime,
          endTime: miningSession.endTime,
          baseReward: miningSession.baseReward,
          status: miningSession.status,
          durationHours: MINING_DURATION_HOURS,
        },
      });
    } catch (error) {
      console.error("Start mining error:", error);
      res.status(500).json({ error: "Failed to start mining session" });
    }
  },
);

// POST /api/mining/ad - Watch ad for +10% boost (up to 5 times)
router.post(
  "/mining/ad",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Get active mining session
      const [activeMining] = await db
        .select()
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, "active"),
          ),
        );

      if (!activeMining) {
        return res
          .status(400)
          .json({ error: "No active mining session found" });
      }

      // Check if max ad boosts reached (5 boosts = 50%)
      if (activeMining.adBoostPercent >= 50) {
        return res.status(400).json({ error: "Maximum ad boosts reached (5/5)" });
      }

      // Apply another +10% boost
      const newAdBoostPercent = activeMining.adBoostPercent + AD_BOOST_PERCENT;
      const newTotalReward = Math.floor(
        activeMining.baseReward * (1 + newAdBoostPercent / 100),
      );

      const [updatedSession] = await db
        .update(miningSessions)
        .set({
          adBoostPercent: newAdBoostPercent,
          totalReward: newTotalReward,
        })
        .where(eq(miningSessions.id, activeMining.id))
        .returning();

      const adsWatched = Math.floor(newAdBoostPercent / 10);
      
      res.json({
        message: `Ad boost applied successfully (${adsWatched}/5)`,
        session: {
          id: updatedSession.id,
          baseReward: updatedSession.baseReward,
          adBoostPercent: updatedSession.adBoostPercent,
          totalReward: updatedSession.totalReward,
          adsWatched: adsWatched,
          adsRemaining: 5 - adsWatched,
          boostAmount: newTotalReward - activeMining.baseReward,
        },
      });
    } catch (error) {
      console.error("Apply ad boost error:", error);
      res.status(500).json({ error: "Failed to apply ad boost" });
    }
  },
);

// POST /api/mining/claim - Claim up to 5 XNRT + ad boost
router.post(
  "/mining/claim",
  authenticateToken,
  requirePermission(PERMISSIONS.CLAIM_MINING),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Get active mining session
      const [activeMining] = await db
        .select()
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, "active"),
          ),
        );

      if (!activeMining) {
        return res
          .status(400)
          .json({ error: "No active mining session found" });
      }

      // Check if mining session is completed
      const now = new Date();
      if (now < activeMining.endTime) {
        const timeRemaining = Math.ceil(
          (activeMining.endTime.getTime() - now.getTime()) / 1000,
        );
        return res.status(400).json({
          error: "Mining session not yet completed",
          timeRemaining: timeRemaining, // seconds
        });
      }

      // Update mining session status to completed
      await db
        .update(miningSessions)
        .set({ status: "completed" })
        .where(eq(miningSessions.id, activeMining.id));

      // Add rewards to user's wallet
      const [wallet] = await db
        .select()
        .from(xnrtWallets)
        .where(eq(xnrtWallets.userId, userId));

      if (!wallet) {
        return res.status(404).json({ error: "Wallet not found" });
      }

      const [updatedWallet] = await db
        .update(xnrtWallets)
        .set({ balance: (wallet.balance || 0) + activeMining.totalReward })
        .where(eq(xnrtWallets.userId, userId))
        .returning();

      // Mark session as claimed
      await db
        .update(miningSessions)
        .set({ status: "claimed" })
        .where(eq(miningSessions.id, activeMining.id));

      // Count total completed mining sessions for achievements
      const completedSessions = await db
        .select()
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, "claimed")
          )
        );

      // Update achievement progress for mining sessions
      await updateAchievementProgress(userId, "mining_sessions", completedSessions.length);

      res.json({
        message: "Mining rewards claimed successfully",
        reward: {
          baseReward: activeMining.baseReward,
          adBoostPercent: activeMining.adBoostPercent,
          totalReward: activeMining.totalReward,
          newBalance: updatedWallet.balance,
        },
      });
    } catch (error) {
      console.error("Claim mining reward error:", error);
      res.status(500).json({ error: "Failed to claim mining rewards" });
    }
  },
);

// GET /api/mining/status - Get current mining session status
router.get(
  "/mining/status",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Get active mining session
      const [activeMining] = await db
        .select()
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, "active"),
          ),
        );

      if (!activeMining) {
        return res.json({
          hasActiveMining: false,
          message: "No active mining session",
        });
      }

      const now = new Date();
      const timeRemaining = Math.max(
        0,
        activeMining.endTime.getTime() - now.getTime(),
      );
      const isCompleted = timeRemaining === 0;

      res.json({
        hasActiveMining: true,
        session: {
          id: activeMining.id,
          startTime: activeMining.startTime,
          endTime: activeMining.endTime,
          baseReward: activeMining.baseReward,
          adBoostPercent: activeMining.adBoostPercent,
          totalReward: activeMining.totalReward,
          status: activeMining.status,
          timeRemaining: Math.ceil(timeRemaining / 1000), // seconds
          isCompleted,
          canClaim: isCompleted,
        },
      });
    } catch (error) {
      console.error("Get mining status error:", error);
      res.status(500).json({ error: "Failed to get mining status" });
    }
  },
);

// GET /api/mining/history - Get user's mining history
router.get(
  "/mining/history",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const miningHistory = await db
        .select()
        .from(miningSessions)
        .where(eq(miningSessions.userId, userId))
        .orderBy(miningSessions.createdAt);

      res.json({
        sessions: miningHistory,
        totalSessions: miningHistory.length,
        totalRewardsClaimed: miningHistory
          .filter((session) => session.status === "claimed")
          .reduce((sum, session) => sum + session.totalReward, 0),
      });
    } catch (error) {
      console.error("Get mining history error:", error);
      res.status(500).json({ error: "Failed to fetch mining history" });
    }
  },
);

export default router;
