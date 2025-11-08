import { Request, Response } from 'express';
import { db } from '../db';
import { 
  xnrtWallets, 
  stakingPositions, 
  referralRewards, 
  taskSubmissions,
  taskTemplates, 
  miningSessions, 
  userAchievements,
  achievements,
  users
} from '../../shared/schema';
import { eq, and, sql, sum } from 'drizzle-orm';

interface AuthenticatedRequest extends Request {
  user?: { userId: number; email: string; role: string };
}

export async function getUserStats(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.userId;

    // Get current wallet balance
    const walletResult = await db
      .select({ balance: xnrtWallets.balance })
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);
    
    const currentBalance = walletResult[0]?.balance || 0;

    // Get active stakes count and total staked amount
    const stakesResult = await db
      .select({
        count: sql<number>`COUNT(*)`,
        totalStaked: sql<number>`COALESCE(SUM(${stakingPositions.amount}), 0)`
      })
      .from(stakingPositions)
      .where(eq(stakingPositions.userId, userId));

    const activeStakes = stakesResult[0]?.count || 0;
    const totalStaked = stakesResult[0]?.totalStaked || 0;

    // Get total referral rewards earned
    const referralRewardsResult = await db
      .select({
        totalLevel1: sql<number>`COALESCE(SUM(${referralRewards.level1Reward}), 0)`,
        totalLevel2: sql<number>`COALESCE(SUM(${referralRewards.level2Reward}), 0)`,
        totalLevel3: sql<number>`COALESCE(SUM(${referralRewards.level3Reward}), 0)`
      })
      .from(referralRewards)
      .where(
        sql`${referralRewards.level1Id} = ${userId} OR ${referralRewards.level2Id} = ${userId} OR ${referralRewards.level3Id} = ${userId}`
      );

    const totalReferralEarnings = (referralRewardsResult[0]?.totalLevel1 || 0) + 
                                 (referralRewardsResult[0]?.totalLevel2 || 0) + 
                                 (referralRewardsResult[0]?.totalLevel3 || 0);

    // Get total task rewards (approved only) - join with taskTemplates to get reward info
    const taskRewardsResult = await db
      .select({
        totalTaskRewards: sql<number>`COALESCE(SUM(${taskTemplates.rewardAmount}), 0)`
      })
      .from(taskSubmissions)
      .innerJoin(taskTemplates, eq(taskSubmissions.taskId, taskTemplates.id))
      .where(
        and(
          eq(taskSubmissions.userId, userId),
          eq(taskSubmissions.status, 'approved'),
          eq(taskTemplates.rewardType, 'XNRT')
        )
      );

    const totalTaskEarnings = taskRewardsResult[0]?.totalTaskRewards || 0;

    // Get total mining rewards
    const miningRewardsResult = await db
      .select({
        totalMiningRewards: sql<number>`COALESCE(SUM(${miningSessions.totalReward}), 0)`
      })
      .from(miningSessions)
      .where(
        and(
          eq(miningSessions.userId, userId),
          eq(miningSessions.status, 'claimed')
        )
      );

    const totalMiningEarnings = miningRewardsResult[0]?.totalMiningRewards || 0;

    // Get total achievement rewards
    const achievementRewardsResult = await db
      .select({
        totalAchievementRewards: sql<number>`COALESCE(SUM(${achievements.rewardXnrt}), 0)`
      })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.isClaimed, true)
        )
      );

    const totalAchievementEarnings = achievementRewardsResult[0]?.totalAchievementRewards || 0;

    // Get referral count (direct referrals)
    const referralCountResult = await db
      .select({
        count: sql<number>`COUNT(*)`
      })
      .from(users)
      .where(eq(users.referredBy, userId));

    const referralCount = referralCountResult[0]?.count || 0;

    // Calculate total earnings from all sources
    const totalEarnings = totalReferralEarnings + 
                         totalTaskEarnings + 
                         totalMiningEarnings + 
                         totalAchievementEarnings;

    res.json({
      success: true,
      data: {
        totalBalance: currentBalance,
        activeStakes: activeStakes,
        totalStaked: totalStaked,
        totalEarnings: totalEarnings,
        referralCount: referralCount,
        earningsBreakdown: {
          referralEarnings: totalReferralEarnings,
          taskEarnings: totalTaskEarnings,
          miningEarnings: totalMiningEarnings,
          achievementEarnings: totalAchievementEarnings
        }
      }
    });

  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user statistics'
    });
  }
}