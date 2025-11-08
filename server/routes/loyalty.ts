import { Router, Response } from "express";
import { db } from "../db";
import { loyaltyScores, miningSessions, users } from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq, count, sql } from "drizzle-orm";

const router = Router();

// Constants for loyalty scoring
const MINING_SESSION_POINTS = 5;
const DIRECT_REFERRAL_POINTS = 10;

// GET /api/loyalty/score - Get user's loyalty score
router.get(
  "/loyalty/score",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Get or create loyalty score record
      const [loyaltyScore] = await db
        .select()
        .from(loyaltyScores)
        .where(eq(loyaltyScores.userId, userId));

      if (!loyaltyScore) {
        // Create initial loyalty score record
        const [newLoyaltyScore] = await db
          .insert(loyaltyScores)
          .values({
            userId,
            totalScore: 0,
            miningSessionsCount: 0,
            directReferralsCount: 0,
          })
          .returning();

        return res.json({
          score: newLoyaltyScore,
          breakdown: {
            miningPoints: 0,
            referralPoints: 0,
          },
        });
      }

      const breakdown = {
        miningPoints: loyaltyScore.miningSessionsCount * MINING_SESSION_POINTS,
        referralPoints:
          loyaltyScore.directReferralsCount * DIRECT_REFERRAL_POINTS,
      };

      res.json({
        score: loyaltyScore,
        breakdown,
      });
    } catch (error) {
      console.error("Get loyalty score error:", error);
      res.status(500).json({ error: "Failed to get loyalty score" });
    }
  },
);

// GET /api/loyalty/leaderboard - Get top loyalty scores
router.get("/loyalty/leaderboard", async (req: Response) => {
  try {
    const topScores = await db
      .select({
        userId: loyaltyScores.userId,
        totalScore: loyaltyScores.totalScore,
        miningSessionsCount: loyaltyScores.miningSessionsCount,
        directReferralsCount: loyaltyScores.directReferralsCount,
        lastUpdated: loyaltyScores.lastUpdated,
      })
      .from(loyaltyScores)
      .orderBy(sql`${loyaltyScores.totalScore} DESC`)
      .limit(10);

    res.json({ leaderboard: topScores });
  } catch (error) {
    console.error("Get leaderboard error:", error);
    res.status(500).json({ error: "Failed to get leaderboard" });
  }
});

// Internal function to update loyalty scores (called by cron job)
export async function updateAllLoyaltyScores() {
  try {
    console.log("Starting loyalty score update...");

    // Get all users
    const allUsers = await db.select({ id: users.id }).from(users);

    for (const user of allUsers) {
      await updateUserLoyaltyScore(user.id);
    }

    console.log(`Updated loyalty scores for ${allUsers.length} users`);
  } catch (error) {
    console.error("Error updating loyalty scores:", error);
  }
}

// Internal function to update a single user's loyalty score
export async function updateUserLoyaltyScore(userId: number) {
  try {
    // Count completed mining sessions
    const [miningCount] = await db
      .select({
        count: count(),
      })
      .from(miningSessions)
      .where(eq(miningSessions.userId, userId));

    // Count direct referrals
    const [referralCount] = await db
      .select({
        count: count(),
      })
      .from(users)
      .where(eq(users.referredBy, userId));

    const miningSessionsCount = miningCount?.count || 0;
    const directReferralsCount = referralCount?.count || 0;
    const totalScore =
      miningSessionsCount * MINING_SESSION_POINTS +
      directReferralsCount * DIRECT_REFERRAL_POINTS;

    // Update or create loyalty score
    const [existingScore] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, userId));

    if (existingScore) {
      await db
        .update(loyaltyScores)
        .set({
          totalScore,
          miningSessionsCount,
          directReferralsCount,
          lastUpdated: new Date(),
        })
        .where(eq(loyaltyScores.userId, userId));
    } else {
      await db.insert(loyaltyScores).values({
        userId,
        totalScore,
        miningSessionsCount,
        directReferralsCount,
      });
    }
  } catch (error) {
    console.error(`Error updating loyalty score for user ${userId}:`, error);
  }
}

// POST /api/loyalty/refresh - Manually refresh user's loyalty score
router.post(
  "/loyalty/refresh",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      await updateUserLoyaltyScore(userId);

      // Get updated score
      const [updatedScore] = await db
        .select()
        .from(loyaltyScores)
        .where(eq(loyaltyScores.userId, userId));

      res.json({
        message: "Loyalty score refreshed successfully",
        score: updatedScore,
      });
    } catch (error) {
      console.error("Refresh loyalty score error:", error);
      res.status(500).json({ error: "Failed to refresh loyalty score" });
    }
  },
);

export default router;
