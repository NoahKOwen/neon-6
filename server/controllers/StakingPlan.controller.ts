import { Request, Response } from "express";
import { db } from "../db";
import { stakingPlans, stakingPositions, xnrtWallets } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

// GET /staking/plans - Get all active staking plans (public)
export const getStakingPlans = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const plans = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true))
      .orderBy(desc(stakingPlans.dailyRate));

    res.json(plans);
  } catch (error) {
    console.error("Error fetching staking plans:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /staking/plans - Create new staking plan (admin only)
export const createStakingPlan = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { tier, name, durationDays, dailyRate, minXNRT, maxXNRT } = req.body;

    if (!tier || !name || !durationDays || !dailyRate || !minXNRT || !maxXNRT) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    const [newPlan] = await db
      .insert(stakingPlans)
      .values({
        tier,
        name,
        durationDays,
        dailyRate,
        minXNRT,
        maxXNRT,
      })
      .returning();

    res
      .status(201)
      .json({ message: "Staking plan created successfully", plan: newPlan });
  } catch (error) {
    console.error("Error creating staking plan:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// PUT /staking/plans/:id - Update staking plan (admin only)
export const updateStakingPlan = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { tier, name, durationDays, dailyRate, minXNRT, maxXNRT, isActive } =
      req.body;

    const [updatedPlan] = await db
      .update(stakingPlans)
      .set({
        tier,
        name,
        durationDays,
        dailyRate,
        minXNRT,
        maxXNRT,
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(stakingPlans.id, id))
      .returning();

    if (!updatedPlan) {
      res.status(404).json({ message: "Staking plan not found" });
      return;
    }

    res.json({
      message: "Staking plan updated successfully",
      plan: updatedPlan,
    });
  } catch (error) {
    console.error("Error updating staking plan:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /staking/plans/:id - Delete staking plan (admin only)
export const deleteStakingPlan = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // Check for active positions
    const activePositions = await db
      .select()
      .from(stakingPositions)
      .where(
        and(
          eq(stakingPositions.planId, id),
          eq(stakingPositions.status, "active"),
        ),
      );

    if (activePositions.length > 0) {
      res.status(400).json({
        message: "Cannot delete plan with active positions",
        activePositions: activePositions.length,
      });
      return;
    }

    await db.delete(stakingPlans).where(eq(stakingPlans.id, id));
    res.json({ message: "Staking plan deleted successfully" });
  } catch (error) {
    console.error("Error deleting staking plan:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /staking/positions - Create new staking position
export const createStakingPosition = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { planId, amount } = req.body;
    const userId = req.user!.userId;

    if (!planId || !amount || amount <= 0) {
      res.status(400).json({ message: "Invalid plan ID or amount" });
      return;
    }

    // Get plan info
    const plan = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.id, planId))
      .limit(1);
    if (plan.length === 0) {
      res.status(404).json({ message: "Staking plan not found" });
      return;
    }

    const planData = plan[0];

    // Validate amount against plan limits
    if (amount < planData.minXNRT || amount > planData.maxXNRT) {
      res.status(400).json({
        message: `Amount must be between ${planData.minXNRT} and ${planData.maxXNRT} XNRT`,
      });
      return;
    }

    // Check user balance
    const wallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);
    if (wallet.length === 0 || (wallet[0].balance || 0) < amount) {
      res.status(400).json({ message: "Insufficient XNRT balance" });
      return;
    }

    // Calculate end date
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + planData.durationDays * 24 * 60 * 60 * 1000,
    );

    // Create position and deduct balance in transaction
    const [newPosition] = await db
      .insert(stakingPositions)
      .values({
        userId,
        planId,
        amount,
        startDate,
        endDate,
      })
      .returning();

    // Deduct from wallet
    await db
      .update(xnrtWallets)
      .set({ balance: (wallet[0].balance || 0) - amount })
      .where(eq(xnrtWallets.userId, userId));

    res
      .status(201)
      .json({
        message: "Staking position created successfully",
        position: newPosition,
      });
  } catch (error: any) {
    console.error("Error creating staking position:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// GET /staking/positions - Get user's staking positions
export const getUserStakingPositions = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const positions = await db
      .select({
        id: stakingPositions.id,
        amount: stakingPositions.amount,
        startDate: stakingPositions.startDate,
        endDate: stakingPositions.endDate,
        status: stakingPositions.status,
        plan: {
          id: stakingPlans.id,
          tier: stakingPlans.tier,
          name: stakingPlans.name,
          durationDays: stakingPlans.durationDays,
          dailyRate: stakingPlans.dailyRate,
          minXNRT: stakingPlans.minXNRT,
          maxXNRT: stakingPlans.maxXNRT,
        },
      })
      .from(stakingPositions)
      .innerJoin(stakingPlans, eq(stakingPositions.planId, stakingPlans.id))
      .where(eq(stakingPositions.userId, userId))
      .orderBy(desc(stakingPositions.startDate));

    res.json(positions);
  } catch (error: any) {
    console.error("Error fetching user staking positions:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// DELETE /staking/positions/:id - Cancel staking position (if allowed)
export const cancelStakingPosition = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    // Get position
    const position = await db
      .select()
      .from(stakingPositions)
      .where(
        and(eq(stakingPositions.id, id), eq(stakingPositions.userId, userId)),
      )
      .limit(1);

    if (position.length === 0) {
      res.status(404).json({ message: "Staking position not found" });
      return;
    }

    const positionData = position[0];

    if (positionData.status !== "active") {
      res.status(400).json({ message: "Position is not active" });
      return;
    }

    // Update position status
    await db
      .update(stakingPositions)
      .set({ status: "cancelled" })
      .where(eq(stakingPositions.id, id));

    // Return XNRT to wallet
    const wallet = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);
    if (wallet.length > 0) {
      await db
        .update(xnrtWallets)
        .set({ balance: (wallet[0].balance || 0) + positionData.amount })
        .where(eq(xnrtWallets.userId, userId));
    }

    res.json({ message: "Staking position cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling staking position:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Calculate ROI helper function
export const calculateROI = (
  amount: number,
  dailyRate: number,
  days: number,
): number => {
  return (dailyRate / 10000) * amount * days;
};
