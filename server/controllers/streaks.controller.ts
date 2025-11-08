import { Request, Response } from 'express';
import { eq, and, desc, gte } from 'drizzle-orm';
import { db } from '../db';
import { 
  userStreaks, 
  streakActivities, 
  streakRewards, 
  streakMilestones,
  users
} from '../../shared/schema';

interface AuthenticatedRequest extends Request {
  user?: { id: number; email: string; role: string };
}

// Get user's streak overview
export async function getUserStreaks(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;

    // Get all user streaks
    const streaks = await db
      .select()
      .from(userStreaks)
      .where(eq(userStreaks.userId, userId));

    // Get recent activities (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentActivities = await db
      .select()
      .from(streakActivities)
      .where(
        and(
          eq(streakActivities.userId, userId),
          gte(streakActivities.activityDate, thirtyDaysAgo)
        )
      )
      .orderBy(desc(streakActivities.activityDate))
      .limit(50);

    // Get claimed rewards
    const rewards = await db
      .select()
      .from(streakRewards)
      .where(eq(streakRewards.userId, userId))
      .orderBy(desc(streakRewards.claimedAt));

    res.json({
      success: true,
      data: {
        streaks,
        recentActivities,
        rewards,
        summary: {
          totalActiveStreaks: streaks.filter(s => s.isActive).length,
          longestOverallStreak: Math.max(...streaks.map(s => s.longestStreak), 0),
          totalRewards: rewards.length,
          totalActiveDays: streaks.reduce((sum, s) => sum + s.totalActiveDays, 0)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching user streaks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch streak data'
    });
  }
}

// Record a new activity and update streaks
export async function recordActivity(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { 
      activityType, 
      description, 
      metadata 
    } = req.body;

    const today = new Date();

    // Calculate points with base values
    const basePoints = getActivityBasePoints(activityType);
    const currentStreak = 1; // Simplified for now
    const streakBonus = Math.floor(basePoints * (currentStreak - 1) * 0.1);

    // Record the activity
    await db.insert(streakActivities).values({
      userId,
      activityType,
      activityDate: today,
      points: basePoints,
      bonusPoints: streakBonus,
      streakDay: currentStreak,
      description: description || `${activityType} activity`,
      metadata: metadata ? JSON.stringify(metadata) : null
    });

    res.json({
      success: true,
      data: {
        currentStreak,
        isConsecutive: false,
        points: basePoints,
        bonusPoints: streakBonus,
        totalPoints: basePoints + streakBonus,
        nextMilestone: getNextMilestone(currentStreak)
      }
    });
  } catch (error) {
    console.error('Error recording streak activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record activity'
    });
  }
}

// Get available milestones and rewards
export async function getStreakMilestones(req: AuthenticatedRequest, res: Response) {
  try {
    const milestones = await db
      .select()
      .from(streakMilestones)
      .where(eq(streakMilestones.isActive, true))
      .orderBy(streakMilestones.dayCount);

    res.json({
      success: true,
      data: milestones
    });
  } catch (error) {
    console.error('Error fetching milestones:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch milestones'
    });
  }
}

// Get leaderboard for streaks
export async function getStreakLeaderboard(req: AuthenticatedRequest, res: Response) {
  try {
    const { streakType = 'overall', limit = 10 } = req.query;

    const leaderboard = await db
      .select({
        userId: userStreaks.userId,
        username: users.username,
        email: users.email,
        streakType: userStreaks.streakType,
        currentStreak: userStreaks.currentStreak,
        longestStreak: userStreaks.longestStreak,
        totalActiveDays: userStreaks.totalActiveDays
      })
      .from(userStreaks)
      .innerJoin(users, eq(userStreaks.userId, users.id))
      .where(eq(userStreaks.isActive, true))
      .orderBy(desc(userStreaks.longestStreak))
      .limit(Number(limit));

    res.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
}

// Helper functions
function getActivityBasePoints(activityType: string): number {
  const pointsMap: Record<string, number> = {
    'login': 1,
    'task_completion': 5,
    'mining_session': 3,
    'stake_created': 10,
    'daily_checkin': 2
  };
  return pointsMap[activityType] || 1;
}

function getNextMilestone(currentStreak: number): number {
  const milestones = [3, 7, 15, 30, 60, 100, 200, 365];
  return milestones.find(m => m > currentStreak) || 999;
}