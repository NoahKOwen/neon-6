import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { db } from "../db";
import { stakingPositions, stakingPlans, xnrtWallets } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const stakeSchema = z.object({
  tierId: z.number().min(1, "Valid tier ID is required"),
  amount: z.number().min(1, "Amount must be at least 1 XNRT"),
});

// Create a new stake
router.post(
  "/stake",
  authenticateToken,
  requirePermission(PERMISSIONS.STAKE_CREATE),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const validatedData = stakeSchema.parse(req.body);
      const { tierId, amount } = validatedData;
      const userId = req.user!.userId;

      // Check user's wallet balance
      const wallet = await db.query.xnrtWallets.findFirst({
        where: eq(xnrtWallets.userId, userId),
      });

      if (!wallet || (wallet.balance || 0) < amount) {
        return res.status(400).json({ message: "Insufficient XNRT balance" });
      }

      // Verify staking tier exists
      const tier = await db.query.stakingTiers.findFirst({
        where: eq(stakingTiers.id, tierId),
      });

      if (!tier) {
        return res.status(404).json({ message: "Invalid staking tier" });
      }

      // Calculate stake end date
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + (tier.durationDays || 0));

      // Create stake record
      const [stake] = await db
        .insert(stakes)
        .values({
          userId,
          tierId,
          amount,
          startDate,
          endDate,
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
          id: stake.id,
          amount,
          tier: tier.name,
          durationDays: tier.durationDays,
          roiPercent: tier.roiPercent,
          startDate: stake.startDate,
          endDate: stake.endDate,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Validation error",
          errors: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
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
  requirePermission(PERMISSIONS.STAKE_VIEW),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const userStakes = await db.query.stakes.findMany({
        where: eq(stakes.userId, userId),
        with: {
          tier: true,
        },
      });

      res.json({ stakes: userStakes });
    } catch (error) {
      console.error("Get stakes error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

export default router;
