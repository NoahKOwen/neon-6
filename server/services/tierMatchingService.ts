import { stakingTiers, StakingTier, findMatchingTier, calculateStakeReturns } from '../constants/stakingTiers';
import { db } from '../db';
import { stakingPlans } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Unified service for tier matching and validation using clean constants
 * This ensures backend consistently uses the clean tier data from constants
 */
export class TierMatchingService {
  
  /**
   * Find matching tier from clean constants based on amount
   */
  static findMatchingTierFromConstants(amount: number): StakingTier | null {
    return findMatchingTier(amount);
  }

  /**
   * Get all available tiers from clean constants
   */
  static getAllTiersFromConstants(): StakingTier[] {
    return [...stakingTiers];
  }

  /**
   * Find matching staking plan from database that corresponds to constants tier
   */
  static async findMatchingDatabasePlan(amount: number) {
    const constantTier = findMatchingTier(amount);
    if (!constantTier) {
      return null;
    }

    // Find corresponding database plan by name and duration
    const plans = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true));

    const matchingPlan = plans.find(plan => 
      plan.name === constantTier.name && 
      plan.durationDays === constantTier.duration
    );

    return {
      constantTier,
      databasePlan: matchingPlan
    };
  }

  /**
   * Validate amount against tier limits using constants
   */
  static validateAmountForTier(amount: number, tierName: string): { isValid: boolean; message?: string } {
    const tier = stakingTiers.find(t => t.name === tierName);
    
    if (!tier) {
      return { isValid: false, message: 'Tier not found' };
    }

    if (amount < tier.min) {
      return { 
        isValid: false, 
        message: `Minimum stake for ${tier.name} is ${tier.min.toLocaleString()} XNRT` 
      };
    }

    if (amount > tier.max) {
      return { 
        isValid: false, 
        message: `Maximum stake for ${tier.name} is ${tier.max.toLocaleString()} XNRT` 
      };
    }

    return { isValid: true };
  }

  /**
   * Calculate stake returns using clean constants
   */
  static calculateReturnsFromConstants(amount: number): any {
    const tier = findMatchingTier(amount);
    if (!tier) {
      throw new Error('No matching tier found for this amount');
    }

    return calculateStakeReturns(amount, tier);
  }

  /**
   * Get tier recommendations based on amount (sorted by best ROI)
   */
  static getTierRecommendations(amount: number): StakingTier[] {
    return stakingTiers
      .filter(tier => amount >= tier.min && amount <= tier.max)
      .sort((a, b) => b.roi - a.roi);
  }

  /**
   * Sync database plans with constants (for maintenance)
   */
  static async syncDatabaseWithConstants(): Promise<boolean> {
    try {
      // This would be called by admin functions to ensure DB is in sync
      const constantsCount = stakingTiers.length;
      const dbPlans = await db
        .select()
        .from(stakingPlans)
        .where(eq(stakingPlans.isActive, true));
      
      // Check if all constants have corresponding database entries
      const missingPlans = stakingTiers.filter(tier => 
        !dbPlans.some(plan => plan.name === tier.name && plan.durationDays === tier.duration)
      );

      return missingPlans.length === 0;
    } catch (error) {
      console.error('Error syncing database with constants:', error);
      return false;
    }
  }
}