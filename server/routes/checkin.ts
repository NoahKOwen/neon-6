import { Router, Response } from "express";
import { db } from "../db";
import { dailyCheckins, xnrtWallets } from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq, and, gte } from "drizzle-orm";

const router = Router();

// Constants
const DAILY_CHECKIN_REWARD = 1; // 1 XNRT per day

// POST /api/checkin - Daily check-in
router.post(
  "/",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of today

      // Check if user already checked in today
      const [existingCheckin] = await db
        .select()
        .from(dailyCheckins)
        .where(
          and(
            eq(dailyCheckins.userId, userId),
            gte(dailyCheckins.checkinDate, today),
          ),
        );

      if (existingCheckin) {
        return res.status(400).json({
          error: "Already checked in today",
          lastCheckin: existingCheckin.checkinDate,
          nextCheckinAvailable: new Date(today.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
        });
      }

      // Create check-in record
      const [checkin] = await db
        .insert(dailyCheckins)
        .values({
          userId,
          checkinDate: new Date(),
          reward: DAILY_CHECKIN_REWARD,
        })
        .returning();

      // Add reward to user's wallet
      const [wallet] = await db
        .select()
        .from(xnrtWallets)
        .where(eq(xnrtWallets.userId, userId));

      if (!wallet) {
        return res.status(404).json({ error: "Wallet not found" });
      }

      const [updatedWallet] = await db
        .update(xnrtWallets)
        .set({ balance: (wallet.balance || 0) + DAILY_CHECKIN_REWARD })
        .where(eq(xnrtWallets.userId, userId))
        .returning();

      res.json({
        message: "Daily check-in successful",
        checkin: {
          id: checkin.id,
          reward: checkin.reward,
          checkinDate: checkin.checkinDate,
        },
        wallet: {
          newBalance: updatedWallet.balance,
          rewardAdded: DAILY_CHECKIN_REWARD,
        },
      });
    } catch (error) {
      console.error("Daily check-in error:", error);
      res.status(500).json({ error: "Failed to process daily check-in" });
    }
  },
);

// GET /api/checkin/status - Check daily check-in status
router.get(
  "/status",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Check today's check-in
      const [todaysCheckin] = await db
        .select()
        .from(dailyCheckins)
        .where(
          and(
            eq(dailyCheckins.userId, userId),
            gte(dailyCheckins.checkinDate, today),
          ),
        );

      // Get check-in streak (consecutive days)
      const recentCheckins = await db
        .select()
        .from(dailyCheckins)
        .where(eq(dailyCheckins.userId, userId))
        .orderBy(dailyCheckins.checkinDate);

      let streak = 0;
      if (recentCheckins.length > 0) {
        // Calculate streak by checking consecutive days
        const sortedCheckins = recentCheckins.sort(
          (a, b) =>
            new Date(b.checkinDate).getTime() -
            new Date(a.checkinDate).getTime(),
        );

        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        // If checked in today, start from today, otherwise from yesterday
        if (!todaysCheckin) {
          currentDate.setDate(currentDate.getDate() - 1);
        }

        for (const checkin of sortedCheckins) {
          const checkinDate = new Date(checkin.checkinDate);
          checkinDate.setHours(0, 0, 0, 0);

          if (checkinDate.getTime() === currentDate.getTime()) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
          } else {
            break;
          }
        }
      }

      const nextCheckinAvailable = new Date(
        today.getTime() + 24 * 60 * 60 * 1000,
      );

      res.json({
        checkedInToday: !!todaysCheckin,
        lastCheckin: todaysCheckin?.checkinDate || null,
        nextCheckinAvailable: todaysCheckin ? nextCheckinAvailable : new Date(),
        streak,
        totalCheckins: recentCheckins.length,
        totalRewardsEarned: recentCheckins.reduce(
          (sum, checkin) => sum + (checkin.reward || 0),
          0,
        ),
      });
    } catch (error) {
      console.error("Check-in status error:", error);
      res.status(500).json({ error: "Failed to get check-in status" });
    }
  },
);

// GET /api/checkin/history - Get check-in history
router.get(
  "/history",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 30; // Last 30 days by default

      const checkinHistory = await db
        .select()
        .from(dailyCheckins)
        .where(eq(dailyCheckins.userId, userId))
        .orderBy(dailyCheckins.checkinDate)
        .limit(limit);

      res.json({
        history: checkinHistory,
        count: checkinHistory.length,
      });
    } catch (error) {
      console.error("Check-in history error:", error);
      res.status(500).json({ error: "Failed to fetch check-in history" });
    }
  },
);

export default router;
