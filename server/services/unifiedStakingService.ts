import { db } from '../db';
import { stakingPlans, stakingPositions, xnrtWallets } from '@shared/schema';
import { eq, sql, and } from 'drizzle-orm';
import { TierMatchingService } from './tierMatchingService';
// import { notificationService } from './notificationService'; // Temporarily disabled

export class UnifiedStakingService {
  // Calculate expected reward based on plan and amount
  static calculateExpectedReward(amount: number, plan: any): number {
    // Using daily rate calculation: (amount / 10000) * (dailyRate / 10) * durationDays
    // dailyRate is stored as integer (multiplied by 10), so divide by 10 to get actual rate
    const normalizedAmount = amount / 10000;
    const actualDailyRate = plan.dailyRate / 10;
    const totalReward = normalizedAmount * actualDailyRate * plan.durationDays;
    return Math.floor(totalReward);
  }

  // Get all active staking plans
  static async getActivePlans() {
    return await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true))
      .orderBy(stakingPlans.durationDays);
  }

  // Create new staking position
  static async createStakingPosition(userId: number, planId: string, amount: number) {
    const plan = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.id, planId))
      .limit(1);

    if (!plan.length) {
      throw new Error('Staking plan not found');
    }

    const stakingPlan = plan[0];

    // Double validation: Check against both database and constants
    const constantsValidation = TierMatchingService.validateAmountForTier(amount, stakingPlan.name);
    if (!constantsValidation.isValid) {
      throw new Error(constantsValidation.message);
    }

    // Validate amount limits against database (backup validation)
    if (amount < stakingPlan.minXNRT || amount > stakingPlan.maxXNRT) {
      throw new Error(`Amount must be between ${stakingPlan.minXNRT} and ${stakingPlan.maxXNRT} XNRT`);
    }

    // Check user balance
    const wallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);

    if (!wallet.length || !wallet[0] || wallet[0].balance < amount) {
      throw new Error('Insufficient XNRT balance');
    }

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + stakingPlan.durationDays * 24 * 60 * 60 * 1000);
    const expectedReward = this.calculateExpectedReward(amount, stakingPlan);

    // Create staking position within a transaction
    const result = await db.transaction(async (tx) => {
      // Deduct amount from wallet
      await tx
        .update(xnrtWallets)
        .set({
          balance: sql`balance - ${amount}`
        })
        .where(eq(xnrtWallets.userId, userId));

      // Create staking position
      const [position] = await tx
        .insert(stakingPositions)
        .values({
          userId,
          planId,
          amount,
          startDate,
          endDate,
          expectedReward,
          status: 'active',
          claimStatus: 'pending'
        })
        .returning();

      return position;
    });

    // Send notification about stake creation
    try {
      const { notificationService } = await import('./notificationService');
      await notificationService.notifyStakeCreated(
        userId,
        stakingPlan.name,
        amount
      );
    } catch (notificationError) {
      console.error('[UnifiedStakingService] Failed to send stake creation notification:', notificationError);
      // Don't fail the stake creation if notification fails
    }

    return result;
  }

  // Get user's staking positions
  static async getUserStakingPositions(userId: number) {
    return await db
      .select({
        position: stakingPositions,
        plan: stakingPlans
      })
      .from(stakingPositions)
      .innerJoin(stakingPlans, eq(stakingPositions.planId, stakingPlans.id))
      .where(eq(stakingPositions.userId, userId))
      .orderBy(stakingPositions.createdAt);
  }

  // Process matured stakes (for cron job)
  static async processMaturedStakes() {
    const now = new Date();
    
    const maturedStakes = await db
      .select({
        position: stakingPositions,
        plan: stakingPlans
      })
      .from(stakingPositions)
      .innerJoin(stakingPlans, eq(stakingPositions.planId, stakingPlans.id))
      .where(
        and(
          eq(stakingPositions.status, 'active'),
          sql`${stakingPositions.endDate} <= ${now}`
        )
      );

    for (const stake of maturedStakes) {
      await db.transaction(async (tx) => {
        const totalReward = stake.position.amount + stake.position.expectedReward;

        // Credit total amount (principal + reward) to wallet
        await tx
          .insert(xnrtWallets)
          .values({
            userId: stake.position.userId,
            balance: totalReward
          })
          .onConflictDoUpdate({
            target: xnrtWallets.userId,
            set: {
              balance: sql`balance + ${totalReward}`
            }
          });

        // Update staking position
        await tx
          .update(stakingPositions)
          .set({
            status: 'completed',
            actualReward: stake.position.expectedReward,
            updatedAt: now
          })
          .where(eq(stakingPositions.id, stake.position.id));
      });

      // Send notification about stake maturity
      try {
        const { notificationService } = await import('./notificationService');
        await notificationService.notifyStakeMatured(
          stake.position.userId,
          stake.plan.name,
          stake.position.expectedReward
        );
      } catch (notificationError) {
        console.error('[UnifiedStakingService] Failed to send stake maturity notification:', notificationError);
        // Don't fail the processing if notification fails
      }
    }

    return maturedStakes.length;
  }

  // Get staking statistics
  static async getStakingStats() {
    const activePositions = await db
      .select({
        count: sql<number>`count(*)`,
        totalStaked: sql<number>`sum(${stakingPositions.amount})`,
        totalRewards: sql<number>`sum(${stakingPositions.expectedReward})`
      })
      .from(stakingPositions)
      .where(eq(stakingPositions.status, 'active'));

    const completedPositions = await db
      .select({
        count: sql<number>`count(*)`,
        totalPaid: sql<number>`sum(${stakingPositions.actualReward})`
      })
      .from(stakingPositions)
      .where(eq(stakingPositions.status, 'completed'));

    return {
      active: activePositions[0] || { count: 0, totalStaked: 0, totalRewards: 0 },
      completed: completedPositions[0] || { count: 0, totalPaid: 0 }
    };
  }
}