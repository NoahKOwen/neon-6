import { Request, Response } from "express";
import { db } from "../db";
import { achievements, userAchievements, userStats, users, xnrtWallets, stakes, stakingTiers } from "../../shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

export class AchievementsController {
  /**
   * GET /api/achievements - Get all available achievements
   */
  static async getAllAchievements(req: Request, res: Response) {
    try {
      const allAchievements = await db
        .select()
        .from(achievements)
        .where(eq(achievements.isActive, true))
        .orderBy(achievements.category, achievements.requirementValue);

      res.json(allAchievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  }

  /**
   * GET /api/achievements/my-progress - Get user's achievement progress
   */
  static async getMyProgress(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Get user achievements with achievement details
      const userAchievementsList = await db
        .select({
          id: userAchievements.id,
          achievementId: userAchievements.achievementId,
          progress: userAchievements.progress,
          isClaimed: userAchievements.isClaimed,
          unlockedAt: userAchievements.unlockedAt,
          name: achievements.name,
          description: achievements.description,
          icon: achievements.icon,
          category: achievements.category,
          requirementType: achievements.requirementType,
          requirementValue: achievements.requirementValue,
          rewardXnrt: achievements.rewardXnrt,
          badgeColor: achievements.badgeColor,
        })
        .from(userAchievements)
        .leftJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(eq(userAchievements.userId, userId));

      // Get all achievements to show progress for uncompleted ones
      const allAchievements = await db
        .select()
        .from(achievements)
        .where(eq(achievements.isActive, true));

      // Calculate user stats from stakes table
      const stakesData = await db
        .select({
          amount: stakes.amount,
          durationDays: stakingTiers.durationDays,
          roiPercent: stakingTiers.roiPercent,
          tierName: stakingTiers.name,
          startDate: stakes.startDate,
          endDate: stakes.endDate,
          status: stakes.status,
        })
        .from(stakes)
        .leftJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
        .where(eq(stakes.userId, userId));

      // Calculate comprehensive stats
      const totalStaked = stakesData.reduce((sum, stake) => sum + (stake.amount || 0), 0);
      const totalStakesCount = stakesData.length;
      const longestStakeDays = Math.max(...stakesData.map(s => s.durationDays || 0), 0);
      
      // Calculate ROI earned (simplified calculation)
      const totalRoiEarned = stakesData.reduce((sum, stake) => {
        if (stake.status === 'matured' && stake.amount && stake.roiPercent) {
          return sum + Math.floor((stake.amount * parseFloat(stake.roiPercent.toString())) / 100);
        }
        return sum;
      }, 0);

      // Calculate days active (days since first stake)
      const firstStakeDate = stakesData.length > 0 
        ? Math.min(...stakesData.map(s => new Date(s.startDate || '').getTime()).filter(t => !isNaN(t)))
        : Date.now();
      const daysActive = Math.floor((Date.now() - firstStakeDate) / (1000 * 60 * 60 * 24));

      const stats = {
        totalStaked,
        totalStakesCount,
        totalRoiEarned,
        daysActive: Math.max(daysActive, 0),
        longestStakeDays,
        currentStreakDays: 0, // Would need more complex calculation
        highestTierReached: stakesData.length > 0 ? stakesData[0]?.tierName || null : null,
      };

      // Calculate progress for all achievements
      const progressData = allAchievements.map((achievement) => {
        const userProgress = userAchievementsList.find(
          (ua) => ua.achievementId === achievement.id
        );

        let currentProgress = 0;
        switch (achievement.requirementType) {
          case "total_staked":
            currentProgress = stats.totalStaked || 0;
            break;
          case "stakes_count":
            currentProgress = stats.totalStakesCount || 0;
            break;
          case "roi_earned":
            currentProgress = stats.totalRoiEarned || 0;
            break;
          case "days_active":
            currentProgress = stats.daysActive || 0;
            break;
          case "longest_stake_days":
            currentProgress = stats.longestStakeDays || 0;
            break;
          case "current_streak_days":
            currentProgress = stats.currentStreakDays || 0;
            break;
          case "tier_reached":
            // This would need tier mapping logic
            currentProgress = 0;
            break;
          default:
            currentProgress = 0;
        }

        const isCompleted = currentProgress >= achievement.requirementValue;
        const progressPercentage = Math.min(
          (currentProgress / achievement.requirementValue) * 100,
          100
        );

        return {
          ...achievement,
          currentProgress,
          progressPercentage,
          isCompleted,
          isUnlocked: !!userProgress,
          isClaimed: userProgress?.isClaimed || false,
          unlockedAt: userProgress?.unlockedAt,
        };
      });

      res.json({
        achievements: progressData,
        userStats: stats,
      });
    } catch (error) {
      console.error("Error fetching user progress:", error);
      res.status(500).json({ error: "Failed to fetch achievement progress" });
    }
  }

  /**
   * POST /api/achievements/claim/:id - Claim achievement reward
   */
  static async claimAchievement(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const achievementId = parseInt(req.params.id);

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Check if achievement exists and is completed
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
        return res.status(404).json({ error: "Achievement not unlocked" });
      }

      if (userAchievement[0].isClaimed) {
        return res.status(400).json({ error: "Achievement already claimed" });
      }

      // Get achievement details
      const achievement = await db
        .select()
        .from(achievements)
        .where(eq(achievements.id, achievementId))
        .limit(1);

      if (!achievement.length) {
        return res.status(404).json({ error: "Achievement not found" });
      }

      // Mark as claimed and update user wallet
      await db.transaction(async (tx) => {
        // Mark achievement as claimed
        await tx
          .update(userAchievements)
          .set({ isClaimed: true })
          .where(
            and(
              eq(userAchievements.userId, userId),
              eq(userAchievements.achievementId, achievementId)
            )
          );

        // Add reward to user wallet
        if (achievement[0]?.rewardXnrt && achievement[0].rewardXnrt > 0) {
          await tx
            .update(xnrtWallets)
            .set({
              balance: sql`balance + ${achievement[0].rewardXnrt}`,
            })
            .where(eq(xnrtWallets.userId, userId));
        }
      });

      res.json({
        message: "Achievement claimed successfully",
        reward: achievement[0].rewardXnrt,
      });
    } catch (error) {
      console.error("Error claiming achievement:", error);
      res.status(500).json({ error: "Failed to claim achievement" });
    }
  }

  /**
   * GET /api/achievements/stats - Get achievement statistics
   */
  static async getAchievementStats(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Get user achievement counts
      const [totalAchievements] = await db
        .select({ count: sql<number>`count(*)` })
        .from(achievements)
        .where(eq(achievements.isActive, true));

      const [unlockedAchievements] = await db
        .select({ count: sql<number>`count(*)` })
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId));

      const [claimedAchievements] = await db
        .select({ count: sql<number>`count(*)` })
        .from(userAchievements)
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.isClaimed, true)
          )
        );

      const [totalRewardsClaimed] = await db
        .select({ total: sql<number>`sum(${achievements.rewardXnrt})` })
        .from(userAchievements)
        .leftJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.isClaimed, true)
          )
        );

      res.json({
        totalAchievements: totalAchievements.count || 0,
        unlockedAchievements: unlockedAchievements.count || 0,
        claimedAchievements: claimedAchievements.count || 0,
        totalRewardsClaimed: totalRewardsClaimed.total || 0,
        completionPercentage: Math.round(
          ((unlockedAchievements.count || 0) / (totalAchievements.count || 1)) * 100
        ),
      });
    } catch (error) {
      console.error("Error fetching achievement stats:", error);
      res.status(500).json({ error: "Failed to fetch achievement statistics" });
    }
  }

  /**
   * POST /api/achievements/check-progress - Check and unlock achievements
   */
  static async checkAndUnlockAchievements(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // This would be called after significant user actions
      await AchievementsController.updateUserProgress(userId);
      
      res.json({ message: "Achievement progress updated" });
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ error: "Failed to check achievements" });
    }
  }

  /**
   * Helper method to update user progress and unlock achievements
   */
  static async updateUserProgress(userId: number) {
    try {
      // Calculate current user stats
      const statsData = await db
        .select({
          totalStaked: sql<number>`COALESCE(SUM(amount), 0)`,
          stakesCount: sql<number>`COALESCE(COUNT(*), 0)`,
          longestStakeDays: sql<number>`COALESCE(MAX(duration), 0)`,
        })
        .from(sql`(SELECT amount, duration FROM stakes WHERE user_id = ${userId}) as user_stakes`);

      const stats = statsData[0] || { totalStaked: 0, stakesCount: 0, longestStakeDays: 0 };

      // Update user stats
      await db
        .insert(userStats)
        .values({
          userId,
          totalStaked: stats.totalStaked,
          totalStakesCount: stats.stakesCount,
          longestStakeDays: stats.longestStakeDays,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: userStats.userId,
          set: {
            totalStaked: stats.totalStaked,
            totalStakesCount: stats.stakesCount,
            longestStakeDays: stats.longestStakeDays,
            updatedAt: new Date(),
          },
        });

      // Check for new achievements to unlock
      const allAchievements = await db
        .select()
        .from(achievements)
        .where(eq(achievements.isActive, true));

      const existingAchievements = await db
        .select({ achievementId: userAchievements.achievementId })
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId));

      const existingIds = new Set(existingAchievements.map(a => a.achievementId));

      // Check each achievement
      for (const achievement of allAchievements) {
        if (existingIds.has(achievement.id)) continue;

        let currentProgress = 0;
        let shouldUnlock = false;

        switch (achievement.requirementType) {
          case "total_staked":
            currentProgress = stats.totalStaked;
            shouldUnlock = currentProgress >= achievement.requirementValue;
            break;
          case "stakes_count":
            currentProgress = stats.stakesCount;
            shouldUnlock = currentProgress >= achievement.requirementValue;
            break;
          case "longest_stake_days":
            currentProgress = stats.longestStakeDays;
            shouldUnlock = currentProgress >= achievement.requirementValue;
            break;
          // Add other requirement types as needed
        }

        if (shouldUnlock) {
          await db.insert(userAchievements).values({
            userId,
            achievementId: achievement.id,
            progress: currentProgress,
            isClaimed: false,
          });
        }
      }
    } catch (error) {
      console.error("Error updating user progress:", error);
    }
  }
}