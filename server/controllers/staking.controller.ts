// server/controllers/staking.controller.ts
import { db } from "../db";
import { stakes, stakingTiers } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { Request, Response } from "express";
// Removed dayjs dependency - using native Date methods instead

export const getStakingTiers = async (_: Request, res: Response) => {
  const tiers = await db.select().from(stakingTiers);
  return res.json(tiers);
};

export const createStakingPosition = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const { tierId, amount } = req.body;
    
    const tier = await db.select().from(stakingTiers).where(eq(stakingTiers.id, tierId)).limit(1);
    if (tier.length === 0) {
      return res.status(400).json({ message: "Invalid tier" });
    }
    
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + (tier[0].durationDays * 24 * 60 * 60 * 1000));
    
    const result = await db.insert(stakes).values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
      status: 'active'
    });
    
    return res.status(201).json({ message: "Staked successfully", result });
  } catch (error) {
    return res.status(500).json({ message: "Error creating stake", error });
  }
};

export const getStakingPlans = async (_: Request, res: Response) => {
  const plans = await db.select().from(stakingTiers);
  return res.json(plans);
};

export const getUserStakingPositions = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        tierName: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, parseInt(userId)));
    
    return res.json(userStakes);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching user stakes", error });
  }
};

// Add missing controller methods that routes.ts expects
export const createStakingTier = async (req: Request, res: Response) => {
  try {
    const tierData = req.body;
    const result = await db.insert(stakingTiers).values(tierData);
    return res.status(201).json({ message: "Staking tier created successfully", result });
  } catch (error) {
    return res.status(500).json({ message: "Error creating staking tier", error });
  }
};

export const deleteStakingTier = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(stakingTiers).where(eq(stakingTiers.id, parseInt(id)));
    return res.json({ message: "Staking tier deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Error deleting staking tier", error });
  }
};

export const createStake = async (req: Request, res: Response) => {
  try {
    const { tierId, amount } = req.body;
    const userId = (req as any).user?.userId; // From auth middleware
    
    const tier = await db.select().from(stakingTiers).where(eq(stakingTiers.id, tierId)).limit(1);
    if (tier.length === 0) {
      return res.status(400).json({ message: "Invalid tier" });
    }
    
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + (tier[0].durationDays * 24 * 60 * 60 * 1000));
    
    const result = await db.insert(stakes).values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
      status: 'active'
    });
    
    return res.status(201).json({ message: "Stake created successfully", result });
  } catch (error) {
    return res.status(500).json({ message: "Error creating stake", error });
  }
};

export const getUserStakes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId; // From auth middleware
    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        tierName: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, userId));
    
    return res.json(userStakes);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching user stakes", error });
  }
};
