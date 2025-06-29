// server/controllers/staking.controller.ts
import { db } from "../db";
import { stakingPlans, stakingPositions, xnrtWallets } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { Request, Response } from "express";
// Removed dayjs dependency - using native Date methods instead

export const getStakingTiers = async (_: Request, res: Response) => {
  try {
    const tiers = await db.select().from(stakingTiers);
    res.json({ tiers });
  } catch (error) {
    console.error("Error fetching staking tiers:", error);
    res.status(500).json({ error: "Failed to fetch staking tiers" });
  }
};

export const createStakingPosition = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const { tierId, amount } = req.body;

    const tier = await db
      .select()
      .from(stakingTiers)
      .where(eq(stakingTiers.id, tierId))
      .limit(1);
    if (tier.length === 0) {
      return res.status(400).json({ message: "Invalid tier" });
    }

    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + tier[0].durationDays * 24 * 60 * 60 * 1000,
    );

    const result = await db.insert(stakes).values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
      status: "active",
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
        durationDays: stakingTiers.durationDays,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, parseInt(userId)));

    return res.json(userStakes);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error fetching user stakes", error });
  }
};

// Add missing controller methods that routes.ts expects
export const createStakingTier = async (req: Request, res: Response) => {
  try {
    const tierData = req.body;
    const result = await db.insert(stakingTiers).values(tierData);
    return res
      .status(201)
      .json({ message: "Staking tier created successfully", result });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error creating staking tier", error });
  }
};

export const deleteStakingTier = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(stakingTiers).where(eq(stakingTiers.id, parseInt(id)));
    return res.json({ message: "Staking tier deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error deleting staking tier", error });
  }
};

export const createStake = async (req: Request, res: Response) => {
  try {
    const { tierId, amount } = req.body;
    const userId = (req as any).user?.userId; // From auth middleware

    if (!userId) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    if (!tierId || !amount || amount <= 0) {
      res.status(400).json({ error: "Valid tier ID and amount are required" });
      return;
    }

    const tier = await db
      .select()
      .from(stakingTiers)
      .where(eq(stakingTiers.id, tierId))
      .limit(1);
    
    if (tier.length === 0) {
      res.status(400).json({ error: "Invalid tier selected" });
      return;
    }

    const selectedTier = tier[0];

    // Validate amount against tier limits
    if (amount < selectedTier.minAmount) {
      res.status(400).json({ 
        error: `Minimum amount for ${selectedTier.name} is ${selectedTier.minAmount} XNRT` 
      });
      return;
    }

    if (amount > selectedTier.maxAmount) {
      res.status(400).json({ 
        error: `Maximum amount for ${selectedTier.name} is ${selectedTier.maxAmount} XNRT` 
      });
      return;
    }

    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + selectedTier.durationDays * 24 * 60 * 60 * 1000,
    );

    const newStake = await db.insert(stakes).values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
      status: "active",
    }).returning();

    res.status(201).json({ 
      success: true,
      message: "Stake created successfully", 
      stake: newStake[0],
      tier: selectedTier
    });
  } catch (error) {
    console.error("Error creating stake:", error);
    res.status(500).json({ error: "Failed to create stake" });
  }
};

export const getUserStakes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId; // From auth middleware
    
    if (!userId) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const userStakes = await db
      .select({
        id: stakes.id,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        claimStatus: stakes.claimStatus,
        tierName: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.userId, userId));

    res.json(userStakes);
  } catch (error) {
    console.error("Error fetching user stakes:", error);
    res.status(500).json({ error: "Failed to fetch user stakes" });
  }
};

export const claimStake = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId; // From auth middleware

    console.log(`Claim request for stake ${id} from user ${userId}`);

    // Fetch stake with tier information
    const stakeResult = await db
      .select({
        id: stakes.id,
        userId: stakes.userId,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        status: stakes.status,
        claimStatus: stakes.claimStatus,
        tierId: stakes.tierId,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(eq(stakes.id, parseInt(id)))
      .limit(1);

    if (stakeResult.length === 0) {
      return res.status(404).json({ message: "Stake not found" });
    }

    const stake = stakeResult[0];

    // Verify user owns stake
    if (stake.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized: Not your stake" });
    }

    // Verify stake is matured
    if (stake.status !== "matured") {
      return res.status(400).json({ message: "Stake is not yet matured" });
    }

    // Verify not yet claimed
    if (stake.claimStatus === "claimed") {
      return res.status(400).json({ message: "Stake already claimed" });
    }

    // Calculate ROI: (roiPercent / 100) * amount
    const roiPercent = parseFloat(stake.roiPercent);
    const roiAmount = Math.floor((stake.amount * roiPercent) / 100);
    const totalPayout = stake.amount + roiAmount;

    // Process claim in transaction
    await db.transaction(async (tx) => {
      // Set claimStatus to claimed
      await tx
        .update(stakes)
        .set({ claimStatus: "claimed" })
        .where(eq(stakes.id, parseInt(id)));

      // Update or create user's XNRT wallet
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
            balance: existingWallet[0].balance! + totalPayout,
          })
          .where(eq(xnrtWallets.userId, userId));
      } else {
        // Create new wallet
        await tx.insert(xnrtWallets).values({
          userId: userId,
          balance: totalPayout,
        });
      }
    });

    return res.json({
      message: "ROI claimed successfully",
      totalPayout,
      principal: stake.amount,
      roi: roiAmount,
    });
  } catch (error) {
    console.error("Error claiming stake:", error);
    return res.status(500).json({ message: "Error claiming stake", error });
  }
};
