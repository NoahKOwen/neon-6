import { Request, Response } from "express";
import { db } from "../db";
import { loyaltyScores, xpLogs, users, xnrtWallets, deposits, stakes, tasks, dailyCheckins } from "@shared/schema";
import { AuthenticatedRequest } from "../middleware/auth";
import { eq, desc, count, sum, sql, and, gte } from "drizzle-orm";

// XP calculation rules
const XP_RULES = {
  DEPOSIT: 5, // +5 XP per USDT deposited
  TASK: 3, // +3 XP per approved task
  STAKING: 2, // +2 XP per day (calculated based on duration)
  REFERRAL: 10, // +10 XP per new referred signup
  DAILY_LOGIN: 5, // +5 XP per day (only once per day)
};

// Level calculation: floor(XP / 100)
const calculateLevel = (xp: number): number => Math.floor(xp / 100);

// Add XP to user with logging
export const addXP = async (
  userId: number,
  source: 'deposit' | 'task' | 'staking' | 'referral' | 'daily-login',
  points: number,
  description?: string,
  referenceId?: number
): Promise<void> => {
  try {
    // Add XP log entry
    await db.insert(xpLogs).values({
      userId,
      source,
      points,
      description,
      referenceId,
    });

    // Get or create loyalty score record
    const [loyaltyScore] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, userId));

    if (!loyaltyScore) {
      // Create new loyalty score record
      await db.insert(loyaltyScores).values({
        userId,
        xp: points,
        level: calculateLevel(points),
        totalScore: 0, // Keep for backward compatibility
        miningSessionsCount: 0,
        directReferralsCount: 0,
      });
    } else {
      // Update existing record
      const newXP = loyaltyScore.xp + points;
      const newLevel = calculateLevel(newXP);
      
      await db
        .update(loyaltyScores)
        .set({
          xp: newXP,
          level: newLevel,
          lastUpdated: new Date(),
        })
        .where(eq(loyaltyScores.userId, userId));
    }
  } catch (error) {
    console.error('Error adding XP:', error);
    throw error;
  }
};

// GET /api/loyalty - Get current user loyalty level & XP
export const getUserLoyalty = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get loyalty score with XP logs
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
          xp: 0,
          level: 0,
          totalScore: 0,
          miningSessionsCount: 0,
          directReferralsCount: 0,
        })
        .returning();

      return res.json({
        success: true,
        data: {
          loyalty: newLoyaltyScore,
          xpBreakdown: {
            deposit: 0,
            task: 0,
            staking: 0,
            referral: 0,
            dailyLogin: 0,
          },
          nextLevelXP: 100,
          progressToNext: 0,
          recentXP: [],
        },
      });
    }

    // Get XP breakdown by source
    const xpBreakdown = await db
      .select({
        source: xpLogs.source,
        totalXP: sum(xpLogs.points),
      })
      .from(xpLogs)
      .where(eq(xpLogs.userId, userId))
      .groupBy(xpLogs.source);

    // Format breakdown
    const breakdown = {
      deposit: 0,
      task: 0,
      staking: 0,
      referral: 0,
      dailyLogin: 0,
    };

    xpBreakdown.forEach((item) => {
      const key = item.source.replace('-', '') as keyof typeof breakdown;
      if (key in breakdown) {
        breakdown[key] = Number(item.totalXP) || 0;
      }
    });

    // Calculate progress to next level
    const currentLevelXP = loyaltyScore.level * 100;
    const nextLevelXP = (loyaltyScore.level + 1) * 100;
    const progressToNext = ((loyaltyScore.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

    // Get recent XP activities (last 10)
    const recentXP = await db
      .select()
      .from(xpLogs)
      .where(eq(xpLogs.userId, userId))
      .orderBy(desc(xpLogs.createdAt))
      .limit(10);

    res.json({
      success: true,
      data: {
        loyalty: loyaltyScore,
        xpBreakdown: breakdown,
        nextLevelXP,
        progressToNext: Math.round(progressToNext),
        recentXP,
      },
    });
  } catch (error) {
    console.error('Get user loyalty error:', error);
    res.status(500).json({ error: 'Failed to get loyalty data' });
  }
};

// POST /api/loyalty/daily-checkin - Add XP for daily login (once/day)
export const dailyCheckin = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if user already checked in today
    const [existingCheckin] = await db
      .select()
      .from(xpLogs)
      .where(
        and(
          eq(xpLogs.userId, userId),
          eq(xpLogs.source, 'daily-login'),
          gte(xpLogs.createdAt, today)
        )
      );

    if (existingCheckin) {
      return res.status(400).json({
        error: 'Already checked in today',
        nextCheckin: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      });
    }

    // Add daily login XP
    await addXP(userId, 'daily-login', XP_RULES.DAILY_LOGIN, 'Daily check-in bonus');

    // Get updated loyalty data
    const [updatedLoyalty] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, userId));

    res.json({
      success: true,
      data: {
        xpGained: XP_RULES.DAILY_LOGIN,
        loyalty: updatedLoyalty,
        message: 'Daily check-in successful!',
      },
    });
  } catch (error) {
    console.error('Daily checkin error:', error);
    res.status(500).json({ error: 'Failed to process daily check-in' });
  }
};

// GET /api/loyalty/history - Get XP log history with filters
export const getXPHistory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { source, limit = 50, offset = 0 } = req.query;

    let query = db
      .select()
      .from(xpLogs)
      .where(eq(xpLogs.userId, userId))
      .orderBy(desc(xpLogs.createdAt))
      .limit(Number(limit))
      .offset(Number(offset));

    // Apply source filter if provided
    if (source && typeof source === 'string') {
      query = db
        .select()
        .from(xpLogs)
        .where(
          and(
            eq(xpLogs.userId, userId),
            eq(xpLogs.source, source)
          )
        )
        .orderBy(desc(xpLogs.createdAt))
        .limit(Number(limit))
        .offset(Number(offset));
    }

    const history = await query;

    // Get total count for pagination
    const [totalCount] = await db
      .select({ count: count() })
      .from(xpLogs)
      .where(eq(xpLogs.userId, userId));

    res.json({
      success: true,
      data: {
        history,
        pagination: {
          total: totalCount.count,
          limit: Number(limit),
          offset: Number(offset),
          hasMore: totalCount.count > Number(offset) + Number(limit),
        },
      },
    });
  } catch (error) {
    console.error('Get XP history error:', error);
    res.status(500).json({ error: 'Failed to get XP history' });
  }
};

// GET /api/loyalty/leaderboard - Get loyalty leaderboard
export const getLoyaltyLeaderboard = async (req: Request, res: Response) => {
  try {
    const { limit = 20 } = req.query;

    const leaderboard = await db
      .select({
        userId: loyaltyScores.userId,
        xp: loyaltyScores.xp,
        level: loyaltyScores.level,
        email: users.email, // For display purposes (anonymized)
      })
      .from(loyaltyScores)
      .leftJoin(users, eq(loyaltyScores.userId, users.id))
      .orderBy(desc(loyaltyScores.xp))
      .limit(Number(limit));

    // Anonymize emails for privacy
    const anonymizedLeaderboard = leaderboard.map((entry, index) => ({
      rank: index + 1,
      userId: entry.userId,
      xp: entry.xp,
      level: entry.level,
      displayName: entry.email ? `${entry.email.substring(0, 3)}***` : 'Anonymous',
    }));

    res.json({
      success: true,
      data: anonymizedLeaderboard,
    });
  } catch (error) {
    console.error('Get loyalty leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
};

// GET /api/admin/loyalty - Admin view of top users
export const getAdminLoyaltyStats = async (req: Request, res: Response) => {
  try {
    const { limit = 50 } = req.query;

    // Get top loyalty users with detailed stats
    const topUsers = await db
      .select({
        userId: loyaltyScores.userId,
        email: users.email,
        xp: loyaltyScores.xp,
        level: loyaltyScores.level,
        lastUpdated: loyaltyScores.lastUpdated,
      })
      .from(loyaltyScores)
      .leftJoin(users, eq(loyaltyScores.userId, users.id))
      .orderBy(desc(loyaltyScores.xp))
      .limit(Number(limit));

    // Get overall stats
    const [stats] = await db
      .select({
        totalUsers: count(),
        averageXP: sql<number>`AVG(${loyaltyScores.xp})`,
        totalXP: sum(loyaltyScores.xp),
      })
      .from(loyaltyScores);

    // Get XP distribution by source
    const xpBySource = await db
      .select({
        source: xpLogs.source,
        totalXP: sum(xpLogs.points),
        count: count(),
      })
      .from(xpLogs)
      .groupBy(xpLogs.source);

    res.json({
      success: true,
      data: {
        topUsers,
        stats: {
          totalUsers: stats.totalUsers,
          averageXP: Math.round(Number(stats.averageXP) || 0),
          totalXP: Number(stats.totalXP) || 0,
        },
        xpDistribution: xpBySource.map(item => ({
          source: item.source,
          totalXP: Number(item.totalXP) || 0,
          count: item.count,
        })),
      },
    });
  } catch (error) {
    console.error('Get admin loyalty stats error:', error);
    res.status(500).json({ error: 'Failed to get admin loyalty stats' });
  }
};

// PATCH /api/admin/loyalty/:userId - Adjust XP manually
export const adjustUserXP = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { xpAdjustment, reason } = req.body;

    if (!xpAdjustment || !reason) {
      return res.status(400).json({ error: 'XP adjustment and reason are required' });
    }

    // Add XP adjustment with admin note
    await addXP(
      Number(userId),
      'daily-login', // Use daily-login as placeholder for admin adjustments
      Number(xpAdjustment),
      `Admin adjustment: ${reason}`
    );

    // Get updated user loyalty data
    const [updatedLoyalty] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, Number(userId)));

    res.json({
      success: true,
      data: {
        xpAdjusted: Number(xpAdjustment),
        reason,
        updatedLoyalty,
      },
    });
  } catch (error) {
    console.error('Adjust user XP error:', error);
    res.status(500).json({ error: 'Failed to adjust user XP' });
  }
};