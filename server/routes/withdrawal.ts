import { Router, Response } from "express";
import { db } from "../db";
import { withdrawals, xnrtWallets } from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Validation schemas
const withdrawalRequestSchema = z.object({
  amount: z.number().min(100, "Minimum withdrawal is 100 XNRT"),
});

const adminUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

// POST /api/withdraw - User requests withdrawal
router.post(
  "/withdraw",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { amount } = withdrawalRequestSchema.parse(req.body);
      const userId = req.user!.userId;

      // Check user's wallet balance
      const [wallet] = await db
        .select()
        .from(xnrtWallets)
        .where(eq(xnrtWallets.userId, userId));

      if (!wallet || !wallet.balance || wallet.balance < amount) {
        return res.status(400).json({ error: "Insufficient balance" });
      }

      // Create withdrawal request
      const [withdrawal] = await db
        .insert(withdrawals)
        .values({
          userId,
          amount,
          status: "pending",
        })
        .returning();

      // Reserve the amount by reducing wallet balance temporarily
      await db
        .update(xnrtWallets)
        .set({ balance: (wallet.balance || 0) - amount })
        .where(eq(xnrtWallets.userId, userId));

      res.json({
        message: "Withdrawal request submitted successfully",
        withdrawal: {
          id: withdrawal.id,
          amount: withdrawal.amount,
          status: withdrawal.status,
          createdAt: withdrawal.createdAt,
        },
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Withdrawal request error:", error);
      res.status(500).json({ error: "Failed to process withdrawal request" });
    }
  },
);

// GET /api/withdraws - View user's withdrawal history
router.get(
  "/withdraws",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const userWithdrawals = await db
        .select()
        .from(withdrawals)
        .where(eq(withdrawals.userId, userId))
        .orderBy(withdrawals.createdAt);

      res.json({ withdrawals: userWithdrawals });
    } catch (error) {
      console.error("Get withdrawals error:", error);
      res.status(500).json({ error: "Failed to fetch withdrawal history" });
    }
  },
);

// PATCH /api/admin/withdraw/:id - Admin approves/rejects
router.patch(
  "/admin/withdraw/:id",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Check if user is admin
      if (
        req.user!.email !== "admin@xnrt.app" &&
        req.user!.email !== "company@xnrt.app"
      ) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const withdrawalId = parseInt(req.params.id);
      const { status, adminNote } = adminUpdateSchema.parse(req.body);

      // Get withdrawal details
      const [withdrawal] = await db
        .select()
        .from(withdrawals)
        .where(eq(withdrawals.id, withdrawalId));

      if (!withdrawal) {
        return res.status(404).json({ error: "Withdrawal not found" });
      }

      if (withdrawal.status !== "pending") {
        return res.status(400).json({ error: "Withdrawal already processed" });
      }

      // Update withdrawal status
      const [updatedWithdrawal] = await db
        .update(withdrawals)
        .set({
          status,
          adminNote,
          updatedAt: new Date(),
        })
        .where(eq(withdrawals.id, withdrawalId))
        .returning();

      // If rejected, refund the amount to user's wallet
      if (status === "rejected") {
        const [wallet] = await db
          .select()
          .from(xnrtWallets)
          .where(eq(xnrtWallets.userId, withdrawal.userId));

        if (wallet) {
          await db
            .update(xnrtWallets)
            .set({ balance: (wallet.balance || 0) + withdrawal.amount })
            .where(eq(xnrtWallets.userId, withdrawal.userId));
        }
      }

      res.json({
        message: `Withdrawal ${status} successfully`,
        withdrawal: updatedWithdrawal,
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Admin withdrawal update error:", error);
      res.status(500).json({ error: "Failed to update withdrawal" });
    }
  },
);

// GET /api/admin/withdraws - Admin view all withdrawals
router.get(
  "/admin/withdraws",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Check if user is admin
      if (
        req.user!.email !== "admin@xnrt.app" &&
        req.user!.email !== "company@xnrt.app"
      ) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const allWithdrawals = await db
        .select({
          id: withdrawals.id,
          userId: withdrawals.userId,
          amount: withdrawals.amount,
          status: withdrawals.status,
          adminNote: withdrawals.adminNote,
          createdAt: withdrawals.createdAt,
          updatedAt: withdrawals.updatedAt,
        })
        .from(withdrawals)
        .orderBy(withdrawals.createdAt);

      res.json({ withdrawals: allWithdrawals });
    } catch (error) {
      console.error("Admin get withdrawals error:", error);
      res.status(500).json({ error: "Failed to fetch withdrawals" });
    }
  },
);

export default router;
