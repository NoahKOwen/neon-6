import { Request, Response } from 'express';
import { db } from '../db';
import { achievements, userAchievements, xnrtWallets, miningSessions } from '../../shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import { AuditService } from '../services/auditService';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    id?: number;
    email: string;
    role: string;
  };
}

// Get user's achievements with progress
export async function getUserAchievements(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Get all achievements with user progress
    const allAchievements = await db
      .select({
        id: achievements.id,
        name: achievements.name,
        description: achievements.description,
        icon: achievements.icon,
        category: achievements.category,
        requirementType: achievements.requirementType,
        requirementValue: achievements.requirementValue,
        rewardXnrt: achievements.rewardXnrt,
        badgeColor: achievements.badgeColor,
        isActive: achievements.isActive,
        createdAt: achievements.createdAt,
        // User progress fields (will be null if user hasn't started)
        currentProgress: userAchievements.progress,
        isClaimed: userAchievements.isClaimed,
        unlockedAt: userAchievements.unlockedAt,
      })
      .from(achievements)
      .leftJoin(
        userAchievements,
        and(
          eq(userAchievements.achievementId, achievements.id),
          eq(userAchievements.userId, userId)
        )
      )
      .where(eq(achievements.isActive, true));

    // Calculate progress percentage and set defaults
    const achievementsWithProgress = allAchievements.map(achievement => {
      const currentProgress = achievement.currentProgress || 0;
      const progressPercentage = achievement.requirementValue > 0 
        ? Math.min((currentProgress / achievement.requirementValue) * 100, 100)
        : 0;

      // Determine completion status based on progress
      const isCompleted = currentProgress >= achievement.requirementValue;
      const isUnlocked = currentProgress > 0 || achievement.unlockedAt !== null;

      return {
        ...achievement,
        currentProgress,
        progressPercentage,
        isUnlocked,
        isCompleted,
        isClaimed: achievement.isClaimed || false,
      };
    });

    res.json(achievementsWithProgress);

  } catch (error) {
    console.error('Error fetching user achievements:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
}

// Claim an achievement reward
export async function claimAchievement(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    const achievementId = parseInt(req.params.achievementId);

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!achievementId) {
      return res.status(400).json({ error: 'Achievement ID is required' });
    }

    // Check if achievement exists and user has completed it
    const userAchievement = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementId, achievementId)
        )
      )
      .limit(1);

    if (!userAchievement.length) {
      return res.status(404).json({ error: 'Achievement not found or not unlocked' });
    }

    const achievement = userAchievement[0];
    
    // Get achievement details for requirement checking
    const achievementDetails = await db
      .select()
      .from(achievements)
      .where(eq(achievements.id, achievementId))
      .limit(1);

    if (!achievementDetails.length) {
      return res.status(404).json({ error: 'Achievement details not found' });
    }

    const details = achievementDetails[0];
    const currentProgress = achievement.progress || 0;
    const isCompleted = currentProgress >= details.requirementValue;

    if (!isCompleted) {
      return res.status(400).json({ error: 'Achievement not completed yet' });
    }

    if (achievement.isClaimed) {
      return res.status(400).json({ error: 'Achievement already claimed' });
    }

    const rewardAmount = details.rewardXnrt;

    // Start transaction
    await db.transaction(async (tx) => {
      // Mark achievement as claimed
      await tx
        .update(userAchievements)
        .set({ 
          isClaimed: true,
        })
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.achievementId, achievementId)
          )
        );

      // Add XNRT reward to user's wallet
      const existingWallet = await tx
        .select()
        .from(xnrtWallets)
        .where(eq(xnrtWallets.userId, userId))
        .limit(1);

      if (existingWallet.length > 0) {
        // Update existing wallet
        await tx
          .update(xnrtWallets)
          .set({
            balance: sql`${xnrtWallets.balance} + ${rewardAmount}`,
          })
          .where(eq(xnrtWallets.userId, userId));
      } else {
        // Create new wallet
        await tx
          .insert(xnrtWallets)
          .values({
            userId: userId,
            balance: rewardAmount,
          });
      }
    });

    // Log achievement claim for audit trail
    await AuditService.log(req, {
      userId: userId,
      action: 'achievement_claimed',
      entityType: 'achievement',
      entityId: achievementId,
      details: {
        achievementName: details.name,
        rewardXnrt: rewardAmount,
        previousProgress: currentProgress,
        requirementValue: details.requirementValue
      },
      success: true
    });

    res.json({
      success: true,
      message: 'Achievement claimed successfully',
      reward: rewardAmount
    });

  } catch (error) {
    console.error('Error claiming achievement:', error);
    res.status(500).json({ error: 'Failed to claim achievement' });
  }
}

// Update user achievement progress (internal function)
export async function updateAchievementProgress(
  userId: number,
  requirementType: string,
  newValue: number
) {
  try {
    // Get all achievements of this type
    const relevantAchievements = await db
      .select()
      .from(achievements)
      .where(
        and(
          eq(achievements.requirementType, requirementType),
          eq(achievements.isActive, true)
        )
      );

    for (const achievement of relevantAchievements) {
      // Check if user already has this achievement
      const existingUserAchievement = await db
        .select()
        .from(userAchievements)
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.achievementId, achievement.id)
          )
        )
        .limit(1);

      if (existingUserAchievement.length > 0) {
        // Update existing achievement progress
        await db
          .update(userAchievements)
          .set({
            progress: newValue,
            unlockedAt: newValue > 0 && !existingUserAchievement[0].unlockedAt 
              ? new Date() 
              : existingUserAchievement[0].unlockedAt,
          })
          .where(
            and(
              eq(userAchievements.userId, userId),
              eq(userAchievements.achievementId, achievement.id)
            )
          );
      } else if (newValue > 0) {
        // Create new user achievement record only if there's progress
        await db
          .insert(userAchievements)
          .values({
            userId: userId,
            achievementId: achievement.id,
            progress: newValue,
            isClaimed: false,
            unlockedAt: new Date(),
          });
      }
    }

  } catch (error) {
    console.error('Error updating achievement progress:', error);
  }
}

// Get all achievements (admin function)
export async function getAllAchievements(req: Request, res: Response) {
  try {
    const allAchievements = await db
      .select()
      .from(achievements)
      .where(eq(achievements.isActive, true));

    res.json(allAchievements);

  } catch (error) {
    console.error('Error fetching all achievements:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
}

// Get achievement stats for user dashboard
export async function getAchievementStats(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Get total achievements count
    const totalAchievements = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(achievements)
      .where(eq(achievements.isActive, true));

    // Get user achievements
    const userAchievementsList = await db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId));

    // Calculate stats
    const unlockedAchievements = userAchievementsList.filter((ua: any) => ua.unlockedAt !== null).length;
    const claimedAchievements = userAchievementsList.filter((ua: any) => ua.isClaimed).length;
    
    // Get achievement details for reward calculation
    const achievementDetails = await db
      .select()
      .from(achievements)
      .where(eq(achievements.isActive, true));

    const totalRewardsClaimed = userAchievementsList
      .filter((ua: any) => ua.isClaimed)
      .reduce((sum: any, ua: any) => {
        const achievement = achievementDetails.find(ad => ad.id === ua.achievementId);
        return sum + (achievement?.rewardXnrt || 0);
      }, 0);

    const totalCount = totalAchievements[0]?.count || 0;
    const completionPercentage = totalCount > 0 ? (claimedAchievements / totalCount) * 100 : 0;

    res.json({
      totalAchievements: totalCount,
      unlockedAchievements,
      claimedAchievements,
      totalRewardsClaimed,
      completionPercentage: Math.round(completionPercentage * 100) / 100
    });

  } catch (error) {
    console.error('Error fetching achievement stats:', error);
    res.status(500).json({ error: 'Failed to fetch achievement stats' });
  }
}

// Refresh mining achievement progress for current user
export async function refreshMiningAchievements(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Count total completed mining sessions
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
      success: true,
      message: 'Mining achievements refreshed successfully',
      completedSessions: completedSessions.length
    });

  } catch (error) {
    console.error('Error refreshing mining achievements:', error);
    res.status(500).json({ error: 'Failed to refresh mining achievements' });
  }
}