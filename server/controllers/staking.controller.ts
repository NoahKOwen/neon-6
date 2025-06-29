// server/controllers/staking.controller.ts
import { db } from "../db";
import { stakingPlans, stakingPositions, xnrtWallets, users } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import { Request, Response } from "express";

export const getStakingTiers = async (_: Request, res: Response) => {
  try {
    const tiers = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true));
    res.json({ tiers });
  } catch (error) {
    console.error("Error fetching staking tiers:", error);
    res.status(500).json({ error: "Failed to fetch staking tiers" });
  }
};

export const createStakingPosition = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const { planId, amount } = req.body;

    // Get the staking plan
    const plan = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.id, planId))
      .limit(1);
    
    if (plan.length === 0) {
      return res.status(400).json({ message: "Invalid staking plan" });
    }

    // Check wallet balance
    const wallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);

    if (wallet.length === 0 || wallet[0].balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Calculate dates and rewards
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + plan[0].durationDays * 24 * 60 * 60 * 1000,
    );
    
    // Calculate expected reward based on daily rate
    const expectedReward = Math.floor((amount / 10000) * plan[0].dailyRate * plan[0].durationDays);

    // Create staking position
    const [position] = await db.insert(stakingPositions).values({
      userId,
      planId,
      amount,
      startDate,
      endDate,
      expectedReward,
      status: "active",
    }).returning();

    // Deduct from wallet
    await db
      .update(xnrtWallets)
      .set({ balance: wallet[0].balance - amount })
      .where(eq(xnrtWallets.userId, userId));

    return res.status(201).json({ 
      message: "Staking position created successfully", 
      position 
    });
  } catch (error) {
    console.error("Error creating staking position:", error);
    return res.status(500).json({ message: "Error creating stake", error });
  }
};

export const getStakingPlans = async (_: Request, res: Response) => {
  try {
    const plans = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true));
    return res.json(plans);
  } catch (error) {
    console.error("Error fetching staking plans:", error);
    return res.status(500).json({ error: "Failed to fetch staking plans" });
  }
};

export const getUserStakingPositions = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const userStakes = await db
      .select({
        id: stakingPositions.id,
        amount: stakingPositions.amount,
        startDate: stakingPositions.startDate,
        endDate: stakingPositions.endDate,
        expectedReward: stakingPositions.expectedReward,
        actualReward: stakingPositions.actualReward,
        status: stakingPositions.status,
        claimStatus: stakingPositions.claimStatus,
        planName: stakingPlans.name,
        tier: stakingPlans.tier,
        dailyRate: stakingPlans.dailyRate,
        durationDays: stakingPlans.durationDays,
      })
      .from(stakingPositions)
      .innerJoin(stakingPlans, eq(stakingPositions.planId, stakingPlans.id))
      .where(eq(stakingPositions.userId, parseInt(userId)));

    return res.json(userStakes);
  } catch (error) {
    console.error("Error fetching user stakes:", error);
    return res
      .status(500)
      .json({ error: "Failed to fetch user stakes" });
  }
};

// For backward compatibility - maps to getUserStakingPositions
export const getUserStakes = async (req: any, res: Response) => {
  try {
    const userId = req.user?.userId || req.userId;
    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const userStakes = await db
      .select({
        id: stakingPositions.id,
        amount: stakingPositions.amount,
        startDate: stakingPositions.startDate,
        endDate: stakingPositions.endDate,
        expectedReward: stakingPositions.expectedReward,
        actualReward: stakingPositions.actualReward,
        status: stakingPositions.status,
        claimStatus: stakingPositions.claimStatus,
        tier: {
          name: stakingPlans.name,
          tier: stakingPlans.tier,
          dailyRate: stakingPlans.dailyRate,
          durationDays: stakingPlans.durationDays,
        }
      })
      .from(stakingPositions)
      .innerJoin(stakingPlans, eq(stakingPositions.planId, stakingPlans.id))
      .where(eq(stakingPositions.userId, userId));

    return res.json({ success: true, data: userStakes });
  } catch (error) {
    console.error("Error fetching user stakes:", error);
    return res
      .status(500)
      .json({ error: "Failed to fetch user stakes" });
  }
};

export const createStake = async (req: any, res: Response) => {
  try {
    const userId = req.user?.userId || req.userId;
    const { tierId, amount } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Get the staking plan (using tierId as planId for backward compatibility)
    const plan = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.id, tierId))
      .limit(1);
    
    if (plan.length === 0) {
      return res.status(400).json({ message: "Invalid staking tier" });
    }

    // Validate amount range
    if (amount < plan[0].minXNRT || amount > plan[0].maxXNRT) {
      return res.status(400).json({ 
        message: `Amount must be between ${plan[0].minXNRT} and ${plan[0].maxXNRT} XNRT` 
      });
    }

    // Check wallet balance
    const wallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);

    if (wallet.length === 0 || wallet[0].balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Calculate dates and rewards
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + plan[0].durationDays * 24 * 60 * 60 * 1000,
    );
    
    // Calculate expected reward based on daily rate
    const expectedReward = Math.floor((amount / 10000) * plan[0].dailyRate * plan[0].durationDays);

    // Create staking position
    const [position] = await db.insert(stakingPositions).values({
      userId,
      planId: tierId,
      amount,
      startDate,
      endDate,
      expectedReward,
      status: "active",
    }).returning();

    // Deduct from wallet
    await db
      .update(xnrtWallets)
      .set({ balance: wallet[0].balance - amount })
      .where(eq(xnrtWallets.userId, userId));

    return res.json({ 
      success: true,
      message: "Stake created successfully", 
      data: {
        ...position,
        tier: plan[0]
      }
    });
  } catch (error) {
    console.error("Error creating stake:", error);
    return res.status(500).json({ message: "Error creating stake", error: error.message });
  }
};