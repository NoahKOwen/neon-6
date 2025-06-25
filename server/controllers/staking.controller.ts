// server/controllers/staking.controller.ts
import { Request, Response } from "express";
import { db } from "../db";
import { stakingTiers, stakes } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

// GET /staking/tiers - Get all staking tiers (public)
export const getStakingTiers = async (req: Request, res: Response): Promise<void> => {
  try {
    const tiers = await db.select().from(stakingTiers).orderBy(desc(stakingTiers.roiPercent));
    res.json(tiers);
  } catch (error) {
    console.error("Error fetching staking tiers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /staking/tiers - Create new staking tier (admin only)
export const createStakingTier = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, durationDays, roiPercent, minAmount, maxAmount } = req.body;
    const [newTier] = await db.insert(stakingTiers).values({
      name,
      durationDays,
      roiPercent,
      minAmount,
      maxAmount,
    }).returning();

    res.status(201).json({ message: "Staking tier created successfully", tier: newTier });
  } catch (error) {
    console.error("Error creating staking tier:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /staking/tiers/:id - Delete staking tier (admin only)
export const deleteStakingTier = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const activeStakes = await db.select().from(stakes).where(eq(stakes.tierId, id));

    if (activeStakes.length > 0) {
      res.status(400).json({
        message: "Cannot delete tier with active stakes",
        activeStakes: activeStakes.length
      });
      return;
    }

    await db.delete(stakingTiers).where(eq(stakingTiers.id, id));
    res.json({ message: "Staking tier deleted successfully" });
  } catch (error) {
    console.error("Error deleting staking tier:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /stakes - Create new stake
export const createStake = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { tierId, amount } = req.body;
    const userId = req.user!.userId;

    console.log(`[STAKE] Creating stake for user ${userId}, tier ${tierId}, amount ${amount}`);

    // Validate input
    if (!tierId || !amount || amount <= 0) {
      res.status(400).json({ message: "Invalid tier ID or amount" });
      return;
    }

    // Get tier info to calculate end date
    const tier = await db.select().from(stakingTiers).where(eq(stakingTiers.id, tierId)).limit(1);
    if (tier.length === 0) {
      res.status(404).json({ message: "Staking tier not found" });
      return;
    }

    // Validate amount against tier limits
    if (amount < tier[0].minAmount || amount > tier[0].maxAmount) {
      res.status(400).json({ 
        message: `Amount must be between ${tier[0].minAmount} and ${tier[0].maxAmount} XNRT` 
      });
      return;
    }

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + tier[0].durationDays * 24 * 60 * 60 * 1000);

    const [newStake] = await db.insert(stakes).values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
    }).returning();

    console.log(`[STAKE] Successfully created stake ${newStake.id}`);
    res.status(201).json({ message: "Stake created successfully", stake: newStake });
  } catch (error: any) {
    console.error("[STAKE] Error creating stake:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// GET /stakes - Get user's stakes
export const getUserStakes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    console.log(`[STAKES] Fetching stakes for user ${userId}`);

    const userStakes = await db.select({
      id: stakes.id,
      amount: stakes.amount,
      startDate: stakes.startDate,
      endDate: stakes.endDate,
      tier: {
        id: stakingTiers.id,
        name: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays,
        minAmount: stakingTiers.minAmount,
        maxAmount: stakingTiers.maxAmount,
      }
    })
    .from(stakes)
    .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
    .where(eq(stakes.userId, userId))
    .orderBy(desc(stakes.startDate));

    console.log(`[STAKES] Found ${userStakes.length} stakes for user ${userId}`);
    res.json(userStakes);
  } catch (error: any) {
    console.error("[STAKES] Error fetching user stakes:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// PUT /staking/tiers/:id - Update a tier (legacy function)
export const updateStakingTierLegacy = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { name, durationDays, roiPercent } = req.body;

  try {
    await db
      .update(stakingTiers)
      .set({ name, durationDays, roiPercent })
      .where(eq(stakingTiers.id, id));
    res.json({ success: true, message: "Tier updated" });
  } catch (error) {
    console.error("Update tier error:", error);
    res.status(500).json({ error: "Failed to update tier" });
  }
};
