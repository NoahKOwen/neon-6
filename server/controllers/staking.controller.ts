import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { stakingTiers, stakes } from "../../shared/schema";
import * as StakingService from "../services/staking.service";

// ---------------- GET All Tiers ----------------
export const getStakingTiers = async (_: Request, res: Response) => {
  try {
    const tiers = await db.select().from(stakingTiers);
    return res.json(tiers);
  } catch (err) {
    return res.status(500).json({ error: "Error fetching staking tiers" });
  }
};

// ---------------- Create Stake (Authenticated) ----------------
export const createStake = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { tierId, amount } = req.body;

    if (!userId || !tierId || !amount) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const stake = await StakingService.createStake(userId, tierId, amount);
    return res.status(201).json({
      message: "✅ Stake created successfully",
      stake,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// ---------------- Get User Stakes ----------------
export const getUserStakes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        claimStatus: stakes.claimStatus,
        tierId: stakes.tierId,
      })
      .from(stakes)
      .where(eq(stakes.userId, userId));

    return res.json(userStakes);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch user stakes" });
  }
};

// ---------------- Claim Stake Reward ----------------
export const claimStake = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const stakeId = parseInt(req.params.id);

    if (!stakeId || isNaN(stakeId)) {
      return res.status(400).json({ error: "Invalid stake ID" });
    }

    const result = await StakingService.claimStakeReward(stakeId, userId);
    return res.json({
      message: "✅ Reward claimed successfully",
      ...result,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};