
import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { db } from "../db";
import { miningSessions, users, xnrtWallets } from "@shared/schema";
import { eq, count, sum, desc, and } from "drizzle-orm";

const router = Router();

// GET /api/admin/mining/sessions - Get all mining sessions (admin only)
router.get(
  "/admin/mining/sessions",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_VIEW_MINING),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const sessions = await db
        .select({
          id: miningSessions.id,
          userId: miningSessions.userId,
          userEmail: users.email,
          startTime: miningSessions.startTime,
          endTime: miningSessions.endTime,
          baseReward: miningSessions.baseReward,
          adBoostPercent: miningSessions.adBoostPercent,
          totalReward: miningSessions.totalReward,
          status: miningSessions.status,
          createdAt: miningSessions.createdAt,
        })
        .from(miningSessions)
        .innerJoin(users, eq(miningSessions.userId, users.id))
        .orderBy(desc(miningSessions.createdAt));

      res.json({
        sessions,
        totalSessions: sessions.length,
      });
    } catch (error) {
      console.error("Get mining sessions error:", error);
      res.status(500).json({ error: "Failed to fetch mining sessions" });
    }
  },
);

// GET /api/admin/mining/stats - Get mining statistics (admin only)
router.get(
  "/admin/mining/stats",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_VIEW_MINING),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Total sessions count
      const [totalSessionsResult] = await db
        .select({ count: count() })
        .from(miningSessions);

      // Active sessions count
      const [activeSessionsResult] = await db
        .select({ count: count() })
        .from(miningSessions)
        .where(eq(miningSessions.status, "active"));

      // Total rewards claimed
      const [totalRewardsResult] = await db
        .select({ total: sum(miningSessions.totalReward) })
        .from(miningSessions)
        .where(eq(miningSessions.status, "claimed"));

      // Top miners
      const topMiners = await db
        .select({
          userId: miningSessions.userId,
          userEmail: users.email,
          totalSessions: count(miningSessions.id),
          totalRewards: sum(miningSessions.totalReward),
        })
        .from(miningSessions)
        .innerJoin(users, eq(miningSessions.userId, users.id))
        .where(eq(miningSessions.status, "claimed"))
        .groupBy(miningSessions.userId, users.email)
        .orderBy(desc(sum(miningSessions.totalReward)))
        .limit(10);

      const totalSessions = totalSessionsResult.count || 0;
      const activeSessions = activeSessionsResult.count || 0;
      const totalRewardsClaimed = Number(totalRewardsResult.total) || 0;
      const claimedSessions = totalSessions - activeSessions;
      const averageSessionReward = claimedSessions > 0 ? totalRewardsClaimed / claimedSessions : 0;

      res.json({
        totalSessions,
        activeSessions,
        totalRewardsClaimed,
        averageSessionReward,
        topMiners: topMiners.map(miner => ({
          userId: miner.userId,
          userEmail: miner.userEmail,
          totalSessions: Number(miner.totalSessions),
          totalRewards: Number(miner.totalRewards) || 0,
        })),
      });
    } catch (error) {
      console.error("Get mining stats error:", error);
      res.status(500).json({ error: "Failed to fetch mining statistics" });
    }
  },
);

// GET /api/admin/mining/suspicious - Get suspicious mining activity (admin only)
router.get(
  "/admin/mining/suspicious",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_VIEW_MINING),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Users with excessive mining sessions (>5 per day)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const suspiciousUsers = await db
        .select({
          userId: miningSessions.userId,
          userEmail: users.email,
          sessionsToday: count(miningSessions.id),
        })
        .from(miningSessions)
        .innerJoin(users, eq(miningSessions.userId, users.id))
        .where(
          and(
            eq(miningSessions.status, "active"),
            // Add date filter here if needed
          ),
        )
        .groupBy(miningSessions.userId, users.email)
        .having(count(miningSessions.id) > 3);

      res.json({
        suspiciousUsers: suspiciousUsers.map(user => ({
          userId: user.userId,
          userEmail: user.userEmail,
          sessionsToday: Number(user.sessionsToday),
          flag: "excessive_mining",
        })),
      });
    } catch (error) {
      console.error("Get suspicious mining activity error:", error);
      res.status(500).json({ error: "Failed to fetch suspicious activity" });
    }
  },
);

export default router;
