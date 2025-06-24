import { Router, Request, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { db } from "../db";
import { deposits, xnrtWallets } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { distributeReferralRewards } from "../utils/referral";

const router = Router();

const depositSchema = z.object({
  amountUSDT: z.number().min(1, "Amount must be at least 1 USDT"),
});

router.post(
  "/deposit",
  authenticateToken,
  requirePermission(PERMISSIONS.FINANCE_DEPOSIT),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const validatedData = depositSchema.parse(req.body);
      const { amountUSDT } = validatedData;
      const userId = req.user!.userId;

      // Calculate XNRT tokens (1 USDT = 100 XNRT)
      const xnrtIssued = amountUSDT * 100;

      // Create deposit record
      const [deposit] = await db
        .insert(deposits)
        .values({
          userId,
          amountUSDT,
          xnrtIssued,
          status: "completed",
        })
        .returning();

      // Update or create user's XNRT wallet
      const existingWallet = await db.query.xnrtWallets.findFirst({
        where: eq(xnrtWallets.userId, userId),
      });

      if (existingWallet) {
        await db
          .update(xnrtWallets)
          .set({ balance: (existingWallet.balance || 0) + xnrtIssued })
          .where(eq(xnrtWallets.userId, userId));
      } else {
        await db.insert(xnrtWallets).values({
          userId,
          balance: xnrtIssued,
        });
      }

      // Distribute referral rewards
      await distributeReferralRewards(userId, amountUSDT);

      res.json({
        message: "Deposit successful",
        deposit: {
          id: deposit.id,
          amountUSDT,
          xnrtIssued,
          status: deposit.status,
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

      console.error("Deposit error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

// Get user's deposit history
router.get(
  "/deposits",
  authenticateToken,
  requirePermission(PERMISSIONS.BASIC_READ),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const userDeposits = await db
        .select()
        .from(deposits)
        .where(eq(deposits.userId, userId))
        .orderBy(deposits.createdAt);

      res.json({ deposits: userDeposits });
    } catch (error) {
      console.error("Get deposits error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

export default router;
