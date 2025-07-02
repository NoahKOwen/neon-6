import { Request, Response } from 'express';
import { db } from '../db';
import { stakes, stakingTiers, xnrtWallets } from '../../shared/schema';
import { eq, and, sql, desc, gte } from 'drizzle-orm';
import { AuthenticatedRequest } from '../middleware/auth';
import { insertStakeSchema, insertStakingTierSchema } from '../../shared/schema';
import z from 'zod';

// Get all active staking tiers
export async function getStakingTiers(req: Request, res: Response) {
  try {
    const tiers = await db
      .select()
      .from(stakingTiers)
      .where(eq(stakingTiers.isActive, true))
      .orderBy(stakingTiers.duration);
    
    return res.json(tiers);
  } catch (error) {
    console.error('Error fetching staking tiers:', error);
    return res.status(500).json({ error: 'Failed to fetch staking tiers' });
  }
}

// Create a new stake
export async function createStake(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Validate request body
    const stakeData = insertStakeSchema.extend({
      tierId: z.number(),
      amount: z.string().transform(val => val),
    }).parse(req.body);

    // Get tier details
    const [tier] = await db
      .select()
      .from(stakingTiers)
      .where(eq(stakingTiers.id, stakeData.tierId));
    
    if (!tier) {
      return res.status(404).json({ error: 'Staking tier not found' });
    }

    if (!tier.isActive) {
      return res.status(400).json({ error: 'This staking tier is not active' });
    }

    // Validate amount against tier limits
    const amount = parseFloat(stakeData.amount);
    const minAmount = parseFloat(tier.minAmount);
    const maxAmount = parseFloat(tier.maxAmount);

    if (amount < minAmount || amount > maxAmount) {
      return res.status(400).json({ 
        error: `Amount must be between ${minAmount} and ${maxAmount} XNRT` 
      });
    }

    // Check user's XNRT balance
    const [wallet] = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId));
    
    if (!wallet || parseFloat(wallet.balance) < amount) {
      return res.status(400).json({ error: 'Insufficient XNRT balance' });
    }

    // Calculate reward based on formula: (amount/10000) × dailyRate × duration
    const reward = (amount / 10000) * parseFloat(tier.dailyRate) * tier.duration;
    
    // Calculate end date
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + tier.duration);

    // Start transaction
    const result = await db.transaction(async (tx) => {
      // Create the stake
      const [newStake] = await tx
        .insert(stakes)
        .values({
          userId,
          tierId: tier.id,
          amount: amount.toString(),
          reward: reward.toFixed(2),
          endDate,
          status: 'active',
        })
        .returning();

      // Deduct amount from user's XNRT wallet
      await tx
        .update(xnrtWallets)
        .set({
          balance: sql`${xnrtWallets.balance}::numeric - ${amount}`,
        })
        .where(eq(xnrtWallets.userId, userId));

      return newStake;
    });

    // Return the created stake with tier information
    const stakeWithTier = {
      ...result,
      tier: {
        name: tier.name,
        duration: tier.duration,
        roiPercent: tier.roiPercent,
        dailyRate: tier.dailyRate,
      }
    };

    return res.status(201).json(stakeWithTier);
  } catch (error) {
    console.error('Error creating stake:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    return res.status(500).json({ error: 'Failed to create stake' });
  }
}

// Get user's stakes
export async function getUserStakes(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        reward: stakes.reward,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        claimedAt: stakes.claimedAt,
        tier: {
          id: stakingTiers.id,
          name: stakingTiers.name,
          duration: stakingTiers.duration,
          roiPercent: stakingTiers.roiPercent,
          dailyRate: stakingTiers.dailyRate,
        }
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, userId))
      .orderBy(desc(stakes.createdAt));

    return res.json(userStakes);
  } catch (error) {
    console.error('Error fetching user stakes:', error);
    return res.status(500).json({ error: 'Failed to fetch stakes' });
  }
}

// Admin: Create a new staking tier
export async function createStakingTier(req: AuthenticatedRequest, res: Response) {
  try {
    const tierData = insertStakingTierSchema.parse(req.body);

    const [newTier] = await db
      .insert(stakingTiers)
      .values(tierData)
      .returning();

    return res.status(201).json(newTier);
  } catch (error) {
    console.error('Error creating staking tier:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    return res.status(500).json({ error: 'Failed to create staking tier' });
  }
}

// Admin: Update a staking tier
export async function updateStakingTier(req: AuthenticatedRequest, res: Response) {
  try {
    const tierId = parseInt(req.params.id);
    const updateData = req.body;

    // Check if tier has active stakes
    const [activeStakes] = await db
      .select({ count: sql<number>`count(*)` })
      .from(stakes)
      .where(and(
        eq(stakes.tierId, tierId),
        eq(stakes.status, 'active')
      ));

    if (activeStakes.count > 0) {
      return res.status(400).json({ 
        error: 'Cannot update tier with active stakes' 
      });
    }

    const [updatedTier] = await db
      .update(stakingTiers)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(stakingTiers.id, tierId))
      .returning();

    if (!updatedTier) {
      return res.status(404).json({ error: 'Staking tier not found' });
    }

    return res.json(updatedTier);
  } catch (error) {
    console.error('Error updating staking tier:', error);
    return res.status(500).json({ error: 'Failed to update staking tier' });
  }
}

// Admin: Delete a staking tier
export async function deleteStakingTier(req: AuthenticatedRequest, res: Response) {
  try {
    const tierId = parseInt(req.params.id);

    // Check if tier has any stakes
    const [stakeCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(stakes)
      .where(eq(stakes.tierId, tierId));

    if (stakeCount.count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete tier with existing stakes' 
      });
    }

    await db
      .delete(stakingTiers)
      .where(eq(stakingTiers.id, tierId));

    return res.json({ message: 'Staking tier deleted successfully' });
  } catch (error) {
    console.error('Error deleting staking tier:', error);
    return res.status(500).json({ error: 'Failed to delete staking tier' });
  }
}