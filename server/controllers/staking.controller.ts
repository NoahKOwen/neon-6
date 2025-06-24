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
    const { name, durationDays, roiPercent, minAmount, maxAmount } = req.body;

    if (!name || !durationDays || !roiPercent || !minAmount || !maxAmount) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (minAmount >= maxAmount) {
      return res.status(400).json({ error: "Maximum amount must be greater than minimum amount" });
    }

    if (durationDays <= 0 || roiPercent <= 0 || minAmount <= 0 || maxAmount <= 0) {
      return res.status(400).json({ error: "All numeric values must be positive" });
    }

    const [tier] = await db
      .insert(stakingTiers)
      .values({
        name,
        durationDays,
        roiPercent,
        minAmount,
        maxAmount,
      })
      .returning();

    res.status(201).json(tier);
  } catch (error) {
    console.error("Error creating staking tier:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteStakingTier = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ error: "Valid tier ID is required" });
    }

    const tier = await db.query.stakingTiers.findFirst({
      where: eq(stakingTiers.id, Number(id)),
    });

    if (!tier) {
      return res.status(404).json({ error: "Staking tier not found" });
    }

    const activeStakes = await db.query.stakes.findMany({
      where: eq(stakes.tierId, Number(id)),
    });

    if (activeStakes.length > 0) {
      return res.status(400).json({ 
        error: "Cannot delete tier with active stakes. Please wait for all stakes to complete." 
      });
    }

    await db.delete(stakingTiers).where(eq(stakingTiers.id, Number(id)));

    res.json({ message: "Staking tier deleted successfully" });
  } catch (error) {
    console.error("Error deleting staking tier:", error);
    res.status(500).json({ error: "Internal server error" });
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