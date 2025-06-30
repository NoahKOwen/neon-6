import { Router, Response, NextFunction } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { db } from "../db";
import { stakingPositions, stakingPlans, xnrtWallets } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const stakeSchema = z.object({
  planId: z.string().min(1, "Valid plan ID is required"),
  amount: z.number().min(1, "Amount must be at least 1 XNRT"),
});

// Create a new stake
router.post(
  "/stake",
  authenticateToken,
  requirePermission("FINANCIAL_TRANSACTIONS"),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const validatedData = stakeSchema.parse(req.body);
      const { planId, amount } = validatedData;
      const userId = req.user!.userId;

      // Check user's wallet balance
      const wallet = await db.query.xnrtWallets.findFirst({
        where: eq(xnrtWallets.userId, userId),
      });

      if (!wallet || (wallet.balance || 0) < amount) {
        return res.status(400).json({ message: "Insufficient XNRT balance" });
      }

      // Verify staking plan exists
      const plan = await db.query.stakingPlans.findFirst({
        where: eq(stakingPlans.id, planId),
      });

      if (!plan) {
        return res.status(404).json({ message: "Invalid staking plan" });
      }

      // Calculate stake end date
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + (plan.durationDays || 0));

      // Calculate expected reward
      const normalizedAmount = amount / 10000;
      const expectedReward = Math.floor(normalizedAmount * plan.dailyRate * plan.durationDays);

      // Create staking position
      const [position] = await db
        .insert(stakingPositions)
        .values({
          userId,
          planId,
          amount,
          startDate,
          endDate,
          expectedReward,
        })
        .returning();

      // Deduct amount from wallet
      await db
        .update(xnrtWallets)
        .set({ balance: (wallet.balance || 0) - amount })
        .where(eq(xnrtWallets.userId, userId));

      res.json({
        message: "Stake created successfully",
        stake: {
          id: position.id,
          amount,
          planName: plan.name,
          durationDays: plan.durationDays,
          dailyRate: plan.dailyRate,
          expectedReward,
          startDate: position.startDate,
          endDate: position.endDate,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: "Validation error",
          errors: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
        return;
      }

      console.error("Stake creation error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

// Get user's stakes
router.get(
  "/stakes",
  authenticateToken,
  requirePermission("VIEW_STAKES"),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;

      const userPositions = await db.query.stakingPositions.findMany({
        where: eq(stakingPositions.userId, userId),
        with: {
          plan: true,
        },
      });

      res.json({ stakes: userPositions });
    } catch (error) {
      console.error("Get stakes error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

export default router;
