
import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { stakingTiers, stakes } from "../../shared/schema";
import * as StakingService from "../services/staking.service";
import { AuthenticatedRequest } from "../middleware/auth";

// ---------------- GET All Tiers ----------------
export const getStakingTiers = async (_: Request, res: Response) => {
  try {
    const tiers = await db.select().from(stakingTiers);
    res.json(tiers);
  } catch (err) {
    console.error("Error fetching staking tiers:", err);
    res.status(500).json({ error: "Error fetching staking tiers" });
  }
};

// ---------------- Create Stake (Authenticated) ----------------
export const createStake = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { tierId, amount } = req.body;

    if (!userId || !tierId || !amount) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    // Validate tier exists
    const tier = await db.select().from(stakingTiers).where(eq(stakingTiers.id, tierId)).limit(1);
    if (tier.length === 0) {
      res.status(400).json({ error: "Invalid staking tier" });
      return;
    }

    // Validate amount is within tier limits
    const selectedTier = tier[0];
    if (amount < selectedTier.minAmount || amount > selectedTier.maxAmount) {
      res.status(400).json({ 
        error: `Amount must be between ${selectedTier.minAmount.toLocaleString()} and ${selectedTier.maxAmount.toLocaleString()} XNRT` 
      });
      return;
    }

    const stake = await StakingService.createStake(userId, tierId, amount);
    res.status(201).json({
      message: "✅ Stake created successfully",
      stake,
    });
  } catch (err: any) {
    console.error("Create stake error:", err);
    res.status(500).json({ error: err.message || "Failed to create stake" });
  }
};

// ---------------- Get User Stakes ----------------
export const getUserStakes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const userStakes = await StakingService.getUserStakes(userId);
    res.json(userStakes);
  } catch (err) {
    console.error("Get user stakes error:", err);
    res.status(500).json({ error: "Failed to fetch user stakes" });
  }
};

// ---------------- Claim Stake Reward ----------------
export const claimStake = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const stakeId = parseInt(req.params.id);

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!stakeId || isNaN(stakeId)) {
      res.status(400).json({ error: "Invalid stake ID" });
      return;
    }

    const result = await StakingService.claimStakeReward(stakeId, userId);
    res.json({
      message: "✅ Reward claimed successfully",
      ...result,
    });
  } catch (err: any) {
    console.error("Claim stake error:", err);
    res.status(500).json({ error: err.message || "Failed to claim stake" });
  }
};

// ---------------- Create Staking Tier (Admin Only) ----------------
export const createStakingTier = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, durationDays, roiPercent, minAmount, maxAmount } = req.body;

    if (!name || !durationDays || !roiPercent || !minAmount || !maxAmount) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const newTier = await db.insert(stakingTiers).values({
      name,
      durationDays,
      roiPercent,
      minAmount,
      maxAmount,
    }).returning();

    res.status(201).json({
      message: "✅ Staking tier created successfully",
      tier: newTier[0],
    });
  } catch (err: any) {
    console.error("Create staking tier error:", err);
    res.status(500).json({ error: "Failed to create staking tier" });
  }
};

// ---------------- Delete Staking Tier (Admin Only) ----------------
export const deleteStakingTier = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const tierId = parseInt(req.params.id);

    if (!tierId || isNaN(tierId)) {
      res.status(400).json({ error: "Invalid tier ID" });
      return;
    }

    // Check if tier has active stakes
    const activeStakes = await db.select().from(stakes).where(eq(stakes.tierId, tierId));
    
    if (activeStakes.length > 0) {
      res.status(400).json({ 
        error: "Cannot delete tier with active stakes" 
      });
      return;
    }

    await db.delete(stakingTiers).where(eq(stakingTiers.id, tierId));

    res.json({
      message: "✅ Staking tier deleted successfully",
    });
  } catch (err: any) {
    console.error("Delete staking tier error:", err);
    res.status(500).json({ error: "Failed to delete staking tier" });
  }
};
