import { db } from '../db';
import { users, deposits, referralRewards, xnrtWallets } from '../../shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import { AuditService } from './auditService';

interface ReferralChain {
  level1?: { id: number; email: string };
  level2?: { id: number; email: string };
  level3?: { id: number; email: string };
}

interface ReferralReward {
  level1Reward: number;
  level2Reward: number;
  level3Reward: number;
  companyCatch: number;
  totalDistributed: number;
}

export class ReferralService {
  
  // Reward percentages
  private static readonly LEVEL_1_PERCENT = 6; // 6%
  private static readonly LEVEL_2_PERCENT = 3; // 3%
  private static readonly LEVEL_3_PERCENT = 1; // 1%
  private static readonly TOTAL_POOL_PERCENT = 10; // 10%

  /**
   * Fetch the referral chain for a given user
   */
  static async fetchReferralChain(userId: number): Promise<ReferralChain> {
    try {
      const user = await db
        .select({
          id: users.id,
          referredBy: users.referredBy,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user.length || !user[0].referredBy) {
        return {};
      }

      const chain: ReferralChain = {};

      // Level 1 referrer (direct referrer)
      if (user[0].referredBy) {
        const level1 = await db
          .select({
            id: users.id,
            email: users.email,
            referredBy: users.referredBy,
          })
          .from(users)
          .where(eq(users.id, user[0].referredBy))
          .limit(1);

        if (level1.length) {
          chain.level1 = {
            id: level1[0].id,
            email: level1[0].email,
          };

          // Level 2 referrer (referrer's referrer)
          if (level1[0].referredBy) {
            const level2 = await db
              .select({
                id: users.id,
                email: users.email,
                referredBy: users.referredBy,
              })
              .from(users)
              .where(eq(users.id, level1[0].referredBy))
              .limit(1);

            if (level2.length) {
              chain.level2 = {
                id: level2[0].id,
                email: level2[0].email,
              };

              // Level 3 referrer (referrer's referrer's referrer)
              if (level2[0].referredBy) {
                const level3 = await db
                  .select({
                    id: users.id,
                    email: users.email,
                  })
                  .from(users)
                  .where(eq(users.id, level2[0].referredBy))
                  .limit(1);

                if (level3.length) {
                  chain.level3 = {
                    id: level3[0].id,
                    email: level3[0].email,
                  };
                }
              }
            }
          }
        }
      }

      return chain;
    } catch (error) {
      console.error('Error fetching referral chain:', error);
      throw new Error('Failed to fetch referral chain');
    }
  }

  /**
   * Calculate referral rewards based on deposit amount
   */
  static calculateRewards(depositAmountXnrt: number): ReferralReward {
    const level1Reward = Math.floor((depositAmountXnrt * this.LEVEL_1_PERCENT) / 100);
    const level2Reward = Math.floor((depositAmountXnrt * this.LEVEL_2_PERCENT) / 100);
    const level3Reward = Math.floor((depositAmountXnrt * this.LEVEL_3_PERCENT) / 100);
    
    const totalDistributed = level1Reward + level2Reward + level3Reward;
    const totalPool = Math.floor((depositAmountXnrt * this.TOTAL_POOL_PERCENT) / 100);
    const companyCatch = totalPool - totalDistributed;

    return {
      level1Reward,
      level2Reward,
      level3Reward,
      companyCatch,
      totalDistributed,
    };
  }

  /**
   * Distribute referral rewards and record in database
   */
  static async distributeReferralReward(depositId: number): Promise<void> {
    try {
      // Get deposit details
      const deposit = await db
        .select({
          id: deposits.id,
          userId: deposits.userId,
          amount: deposits.amount,
          xnrtIssued: deposits.xnrtIssued,
        })
        .from(deposits)
        .where(eq(deposits.id, depositId))
        .limit(1);

      if (!deposit.length) {
        throw new Error('Deposit not found');
      }

      const { userId, xnrtIssued } = deposit[0];
      const amountInXnrt = xnrtIssued || 0;

      // Fetch referral chain
      const referralChain = await this.fetchReferralChain(userId);

      // Calculate rewards
      const rewards = this.calculateRewards(amountInXnrt);

      // Start database transaction
      await db.transaction(async (tx) => {
        // Record referral reward in database
        await tx.insert(referralRewards).values({
          depositId,
          level1Id: referralChain.level1?.id || null,
          level2Id: referralChain.level2?.id || null,
          level3Id: referralChain.level3?.id || null,
          level1Reward: rewards.level1Reward,
          level2Reward: rewards.level2Reward,
          level3Reward: rewards.level3Reward,
          companyCatch: rewards.companyCatch,
          totalDepositAmount: amountInXnrt,
        });

        // Distribute rewards to referrers' wallets
        if (referralChain.level1 && rewards.level1Reward > 0) {
          await this.addToWallet(tx, referralChain.level1.id, rewards.level1Reward);
        }

        if (referralChain.level2 && rewards.level2Reward > 0) {
          await this.addToWallet(tx, referralChain.level2.id, rewards.level2Reward);
        }

        if (referralChain.level3 && rewards.level3Reward > 0) {
          await this.addToWallet(tx, referralChain.level3.id, rewards.level3Reward);
        }
      });

      console.log(`✅ Referral rewards distributed for deposit ${depositId}:`, {
        level1: rewards.level1Reward,
        level2: rewards.level2Reward,
        level3: rewards.level3Reward,
        companyCatch: rewards.companyCatch,
      });

    } catch (error) {
      console.error('Error distributing referral reward:', error);
      throw new Error('Failed to distribute referral reward');
    }
  }

  /**
   * Add reward to user's XNRT wallet
   */
  private static async addToWallet(tx: any, userId: number, amount: number): Promise<void> {
    try {
      // Check if wallet exists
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
            balance: sql`${xnrtWallets.balance} + ${amount}`,
          })
          .where(eq(xnrtWallets.userId, userId));
      } else {
        // Create new wallet
        await tx.insert(xnrtWallets).values({
          userId,
          balance: amount,
        });
      }
    } catch (error) {
      console.error('Error adding to wallet:', error);
      throw new Error('Failed to add reward to wallet');
    }
  }

  /**
   * Get referral summary for a user
   */
  static async getReferralSummary(userId: number): Promise<{
    userId: number;
    level1Reward: number;
    level2Reward: number;
    level3Reward: number;
    totalReferralReward: number;
    totalReferrals: number;
    directReferrals: number;
  }> {
    try {
      // Get total rewards earned by this user as a referrer
      const level1Rewards = await db
        .select({
          totalReward: sql<number>`COALESCE(SUM(${referralRewards.level1Reward}), 0)`,
        })
        .from(referralRewards)
        .where(eq(referralRewards.level1Id, userId));

      const level2Rewards = await db
        .select({
          totalReward: sql<number>`COALESCE(SUM(${referralRewards.level2Reward}), 0)`,
        })
        .from(referralRewards)
        .where(eq(referralRewards.level2Id, userId));

      const level3Rewards = await db
        .select({
          totalReward: sql<number>`COALESCE(SUM(${referralRewards.level3Reward}), 0)`,
        })
        .from(referralRewards)
        .where(eq(referralRewards.level3Id, userId));

      // Get referral counts
      const directReferrals = await db
        .select({
          count: sql<number>`COUNT(*)`,
        })
        .from(users)
        .where(eq(users.referredBy, userId));

      const totalReferrals = await db
        .select({
          count: sql<number>`COUNT(DISTINCT ${referralRewards.depositId})`,
        })
        .from(referralRewards)
        .where(
          sql`${referralRewards.level1Id} = ${userId} OR ${referralRewards.level2Id} = ${userId} OR ${referralRewards.level3Id} = ${userId}`
        );

      const level1Total = level1Rewards[0]?.totalReward || 0;
      const level2Total = level2Rewards[0]?.totalReward || 0;
      const level3Total = level3Rewards[0]?.totalReward || 0;

      return {
        userId,
        level1Reward: level1Total,
        level2Reward: level2Total,
        level3Reward: level3Total,
        totalReferralReward: level1Total + level2Total + level3Total,
        totalReferrals: totalReferrals[0]?.count || 0,
        directReferrals: directReferrals[0]?.count || 0,
      };
    } catch (error) {
      console.error('Error getting referral summary:', error);
      throw new Error('Failed to get referral summary');
    }
  }
}