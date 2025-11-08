import { Request } from 'express';
import { db } from '../db';
import { xnrtWallets, userAchievements, achievements, taskSubmissions, taskTemplates, miningSessions, referralRewards } from '../../shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import { AuditService } from './auditService';

export interface RewardSyncResult {
  success: boolean;
  oldBalance: number;
  newBalance: number;
  rewardAmount: number;
  source: 'achievement' | 'task' | 'mining' | 'referral';
  details: any;
}

export class RewardSyncService {
  
  /**
   * Synchronize reward balance for achievements
   */
  static async syncAchievementReward(
    req: Request,
    userId: number,
    achievementId: number,
    rewardAmount: number
  ): Promise<RewardSyncResult> {
    try {
      const oldBalance = await this.getCurrentBalance(userId);
      
      // Update wallet balance
      await this.updateWalletBalance(userId, rewardAmount);
      
      const newBalance = await this.getCurrentBalance(userId);
      
      // Create audit log
      await AuditService.log(req, {
        userId: userId,
        action: 'reward_sync_achievement',
        entityType: 'achievement_reward',
        entityId: achievementId,
        details: {
          rewardAmount,
          oldBalance,
          newBalance,
          source: 'achievement'
        },
        success: true
      });

      return {
        success: true,
        oldBalance,
        newBalance,
        rewardAmount,
        source: 'achievement',
        details: { achievementId }
      };
    } catch (error) {
      console.error('Achievement reward sync error:', error);
      return {
        success: false,
        oldBalance: 0,
        newBalance: 0,
        rewardAmount,
        source: 'achievement',
        details: { error: error.message }
      };
    }
  }

  /**
   * Synchronize reward balance for tasks
   */
  static async syncTaskReward(
    req: Request,
    userId: number,
    taskId: number,
    rewardAmount: number,
    submissionId: number
  ): Promise<RewardSyncResult> {
    try {
      const oldBalance = await this.getCurrentBalance(userId);
      
      // Update wallet balance
      await this.updateWalletBalance(userId, rewardAmount);
      
      const newBalance = await this.getCurrentBalance(userId);
      
      // Create audit log
      await AuditService.log(req, {
        userId: userId,
        action: 'reward_sync_task',
        entityType: 'task_reward',
        entityId: submissionId,
        details: {
          taskId,
          rewardAmount,
          oldBalance,
          newBalance,
          source: 'task'
        },
        success: true
      });

      return {
        success: true,
        oldBalance,
        newBalance,
        rewardAmount,
        source: 'task',
        details: { taskId, submissionId }
      };
    } catch (error) {
      console.error('Task reward sync error:', error);
      return {
        success: false,
        oldBalance: 0,
        newBalance: 0,
        rewardAmount,
        source: 'task',
        details: { error: error.message }
      };
    }
  }

  /**
   * Synchronize reward balance for mining
   */
  static async syncMiningReward(
    req: Request,
    userId: number,
    sessionId: number,
    rewardAmount: number
  ): Promise<RewardSyncResult> {
    try {
      const oldBalance = await this.getCurrentBalance(userId);
      
      // Update wallet balance
      await this.updateWalletBalance(userId, rewardAmount);
      
      const newBalance = await this.getCurrentBalance(userId);
      
      // Create audit log
      await AuditService.log(req, {
        userId: userId,
        action: 'reward_sync_mining',
        entityType: 'mining_reward',
        entityId: sessionId,
        details: {
          rewardAmount,
          oldBalance,
          newBalance,
          source: 'mining'
        },
        success: true
      });

      return {
        success: true,
        oldBalance,
        newBalance,
        rewardAmount,
        source: 'mining',
        details: { sessionId }
      };
    } catch (error) {
      console.error('Mining reward sync error:', error);
      return {
        success: false,
        oldBalance: 0,
        newBalance: 0,
        rewardAmount,
        source: 'mining',
        details: { error: error.message }
      };
    }
  }

  /**
   * Synchronize reward balance for referrals
   */
  static async syncReferralReward(
    req: Request,
    userId: number,
    depositId: number,
    rewardAmount: number,
    level: number
  ): Promise<RewardSyncResult> {
    try {
      const oldBalance = await this.getCurrentBalance(userId);
      
      // Update wallet balance
      await this.updateWalletBalance(userId, rewardAmount);
      
      const newBalance = await this.getCurrentBalance(userId);
      
      // Create audit log
      await AuditService.log(req, {
        userId: userId,
        action: 'reward_sync_referral',
        entityType: 'referral_reward',
        entityId: depositId,
        details: {
          rewardAmount,
          oldBalance,
          newBalance,
          level,
          source: 'referral'
        },
        success: true
      });

      return {
        success: true,
        oldBalance,
        newBalance,
        rewardAmount,
        source: 'referral',
        details: { depositId, level }
      };
    } catch (error) {
      console.error('Referral reward sync error:', error);
      return {
        success: false,
        oldBalance: 0,
        newBalance: 0,
        rewardAmount,
        source: 'referral',
        details: { error: error.message }
      };
    }
  }

  /**
   * Get current wallet balance for user
   */
  private static async getCurrentBalance(userId: number): Promise<number> {
    const wallet = await db
      .select({ balance: xnrtWallets.balance })
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);
    
    return wallet[0]?.balance || 0;
  }

  /**
   * Update or create wallet balance
   */
  private static async updateWalletBalance(userId: number, rewardAmount: number): Promise<void> {
    const existingWallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);

    if (existingWallet.length > 0) {
      // Update existing wallet
      await db
        .update(xnrtWallets)
        .set({
          balance: sql`${xnrtWallets.balance} + ${rewardAmount}`,
        })
        .where(eq(xnrtWallets.userId, userId));
    } else {
      // Create new wallet
      await db
        .insert(xnrtWallets)
        .values({
          userId: userId,
          balance: rewardAmount,
        });
    }
  }

  /**
   * Audit all reward systems and ensure synchronization
   */
  static async auditAllRewardSystems(req: Request, userId: number): Promise<{
    totalCalculated: number;
    currentBalance: number;
    discrepancy: number;
    breakdown: {
      achievements: number;
      tasks: number;
      mining: number;
      referrals: number;
    };
  }> {
    try {
      // Calculate total from all sources
      const achievementRewards = await db
        .select({
          total: sql<number>`COALESCE(SUM(${achievements.rewardXnrt}), 0)`
        })
        .from(userAchievements)
        .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.isClaimed, true)
          )
        );

      const taskRewards = await db
        .select({
          total: sql<number>`COALESCE(SUM(${taskTemplates.rewardAmount}), 0)`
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

      const miningRewards = await db
        .select({
          total: sql<number>`COALESCE(SUM(${miningSessions.totalReward}), 0)`
        })
        .from(miningSessions)
        .where(
          and(
            eq(miningSessions.userId, userId),
            eq(miningSessions.status, 'claimed')
          )
        );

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

      const breakdown = {
        achievements: achievementRewards[0]?.total || 0,
        tasks: taskRewards[0]?.total || 0,
        mining: miningRewards[0]?.total || 0,
        referrals: (referralRewardsResult[0]?.totalLevel1 || 0) + 
                  (referralRewardsResult[0]?.totalLevel2 || 0) + 
                  (referralRewardsResult[0]?.totalLevel3 || 0)
      };

      const totalCalculated = breakdown.achievements + breakdown.tasks + breakdown.mining + breakdown.referrals;
      const currentBalance = await this.getCurrentBalance(userId);
      const discrepancy = Math.abs(totalCalculated - currentBalance);

      // Log audit results
      await AuditService.log(req, {
        userId: userId,
        action: 'reward_system_audit',
        entityType: 'wallet_audit',
        details: {
          totalCalculated,
          currentBalance,
          discrepancy,
          breakdown,
          timestamp: new Date()
        },
        success: discrepancy === 0
      });

      return {
        totalCalculated,
        currentBalance,
        discrepancy,
        breakdown
      };
    } catch (error) {
      console.error('Reward audit error:', error);
      throw error;
    }
  }
}