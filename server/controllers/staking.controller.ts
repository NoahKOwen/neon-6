import { Request, Response } from 'express';
import { db } from '../db';
import { stakingTiers, stakes, xnrtWallets } from '../../shared/schema';
import { AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';
import { insertStakingTierSchema, insertStakeSchema } from '../../shared/schema';

// Get all staking tiers
export const getStakingTiers = async (req: Request, res: Response) => {
  try {
    const tiers = await db.select().from(stakingTiers);
    res.json(tiers);
  } catch (error) {
    console.error('Error fetching staking tiers:', error);
    res.status(500).json({ error: 'Failed to fetch staking tiers' });
  }
};

// Create new staking tier (admin only)
export const createStakingTier = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const validatedData = insertStakingTierSchema.parse(req.body);
    
    const [newTier] = await db
      .insert(stakingTiers)
      .values(validatedData)
      .returning();
    
    res.status(201).json(newTier);
  } catch (error) {
    console.error('Error creating staking tier:', error);
    res.status(500).json({ error: 'Failed to create staking tier' });
  }
};

// Create new stake
export const createStake = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { tierId, amount } = req.body;
    const userId = req.user!.userId;

    // Validate input
    if (!tierId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid tier ID or amount' });
    }

    // Check if tier exists
    const [tier] = await db
      .select()
      .from(stakingTiers)
      .where(eq(stakingTiers.id, tierId));

    if (!tier) {
      return res.status(404).json({ error: 'Staking tier not found' });
    }

    // Check user's wallet balance
    const [wallet] = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId));

    if (!wallet || wallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient XNRT balance' });
    }

    // Calculate end date
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + tier.durationDays);

    // Create stake
    const [newStake] = await db
      .insert(stakes)
      .values({
        userId,
        tierId,
        amount,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      })
      .returning();

    // Update wallet balance
    await db
      .update(xnrtWallets)
      .set({ balance: wallet.balance - amount })
      .where(eq(xnrtWallets.userId, userId));

    // Return stake with tier information
    const stakeWithTier = {
      ...newStake,
      tier,
    };

    res.status(201).json(stakeWithTier);
  } catch (error) {
    console.error('Error creating stake:', error);
    res.status(500).json({ error: 'Failed to create stake' });
  }
};

// Get user's stakes
export const getUserStakes = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        tier: {
          id: stakingTiers.id,
          name: stakingTiers.name,
          durationDays: stakingTiers.durationDays,
          roiPercent: stakingTiers.roiPercent,
        },
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, userId));

    res.json(userStakes);
  } catch (error) {
    console.error('Error fetching user stakes:', error);
    res.status(500).json({ error: 'Failed to fetch stakes' });
  }
};