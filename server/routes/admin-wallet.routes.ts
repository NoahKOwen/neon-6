import { Router, Request, Response } from "express";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { wallets, deposits, withdrawals, users, referralRewards, xnrtWallets } from "../../shared/schema";
import { authenticateToken } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { ReferralService } from "../services/referral.service";
import { AuditService } from "../services/auditService";

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const router = Router();

// Validation schemas
const depositApprovalSchema = z.object({
  action: z.enum(["approve", "reject"]),
  adminNote: z.string().optional(),
});

const depositFilterSchema = z.object({
  userId: z.number().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
});

// PATCH /api/admin/deposit/:id/approve - Admin approves/rejects deposit
router.patch("/admin/deposit/:id/approve", 
  authenticateToken,
  requirePermission(PERMISSIONS.MANAGE_DEPOSITS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const depositId = parseInt(req.params.id);
      const validatedData = depositApprovalSchema.parse(req.body);

      // Get deposit details
      const deposit = await db.query.deposits.findFirst({
        where: eq(deposits.id, depositId),
        with: {
          user: true,
        },
      });

      if (!deposit) {
        return res.status(404).json({
          success: false,
          error: "Deposit not found",
        });
      }

      if (deposit.status !== "pending") {
        return res.status(400).json({
          success: false,
          error: "Deposit has already been processed",
        });
      }

      if (validatedData.action === "approve") {
        const creditedXnrt = deposit.amount * 100; // 1 USDT = 100 XNRT
        let referralResult = null;

        // Start comprehensive database transaction
        await db.transaction(async (tx) => {
          // Update deposit status with XNRT amount
          await tx
            .update(deposits)
            .set({
              status: "approved",
              approvedAt: new Date(),
              xnrtIssued: creditedXnrt,
            })
            .where(eq(deposits.id, depositId));

          // Credit XNRT to user's wallet (using XNRT wallets table)
          await tx
            .insert(xnrtWallets)
            .values({
              userId: deposit.userId,
              balance: creditedXnrt,
            })
            .onConflictDoUpdate({
              target: xnrtWallets.userId,
              set: {
                balance: sql`balance + ${creditedXnrt}`,
              },
            });

          // Process referral rewards within transaction
          try {
            referralResult = await ReferralService.distributeReferralReward(deposit.id);
          } catch (referralError) {
            console.error("Referral processing error:", referralError);
            // Throw error to rollback transaction if referral fails
            const errorMessage = referralError instanceof Error ? referralError.message : 'Unknown referral error';
            throw new Error(`Failed to process referral rewards: ${errorMessage}`);
          }
        });

        // Log successful deposit approval
        await AuditService.logDepositAction(req, 'deposit_approved', depositId, {
          userId: deposit.userId,
          amount: deposit.amount,
          xnrtIssued: creditedXnrt,
          adminNote: validatedData.adminNote,
          referralRewards: referralResult,
        });

        res.json({
          success: true,
          message: "Deposit approved successfully",
          data: {
            depositId,
            xnrtIssued: creditedXnrt,
            status: "approved",
            referralRewards: referralResult,
          },
        });
      } else {
        // Reject deposit with transaction safety
        await db.transaction(async (tx) => {
          await tx
            .update(deposits)
            .set({
              status: "rejected",
              approvedAt: new Date(),
            })
            .where(eq(deposits.id, depositId));
        });

        // Log deposit rejection
        await AuditService.logDepositAction(req, 'deposit_rejected', deposit.id, {
          userId: deposit.userId,
          amountUSDT: deposit.amount,
          adminNote: validatedData.adminNote,
          reason: 'Admin rejection',
        });

        res.json({
          success: true,
          message: "Deposit rejected",
          data: {
            depositId,
            status: "rejected",
          },
        });
      }
    } catch (error) {
      // Log error for audit trail
      await AuditService.logError(req, 'deposit_action_failed', 'deposit', error as Error, deposit.id);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: "Validation error",
          details: error.errors,
        });
      }

      console.error("Deposit approval error:", error);
      res.status(500).json({ 
        success: false, 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// GET /api/admin/deposits - Get pending/all deposits with filters
router.get("/admin/deposits", 
  authenticateToken,
  requirePermission(PERMISSIONS.VIEW_DEPOSITS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const query = req.query;
      
      // Parse and validate filters
      const filters: any = {};
      
      if (query.userId) {
        filters.userId = parseInt(query.userId as string);
      }
      
      if (query.status) {
        filters.status = query.status as string;
      }

      // Build where conditions
      const whereConditions = [];
      
      if (filters.userId) {
        whereConditions.push(eq(deposits.userId, filters.userId));
      }
      
      if (filters.status) {
        whereConditions.push(eq(deposits.status, filters.status));
      }

      // Date range filters
      if (query.fromDate) {
        whereConditions.push(gte(deposits.createdAt, new Date(query.fromDate as string)));
      }
      
      if (query.toDate) {
        whereConditions.push(lte(deposits.createdAt, new Date(query.toDate as string)));
      }

      // Combine conditions
      const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

      // Get deposits with user information
      const allDeposits = await db.query.deposits.findMany({
        where: whereClause,
        with: {
          user: {
            columns: {
              id: true,
              email: true,
              username: true,
            },
          },
        },
        orderBy: [desc(deposits.createdAt)],
      });

      res.json({
        success: true,
        data: allDeposits,
        total: allDeposits.length,
      });
    } catch (error) {
      console.error("Get admin deposits error:", error);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  }
);

// GET /api/admin/withdrawals - Get all withdrawal requests
router.get("/admin/withdrawals", 
  authenticateToken,
  requirePermission(PERMISSIONS.MANAGE_WITHDRAWALS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const allWithdrawals = await db.query.withdrawals.findMany({
        with: {
          user: {
            columns: {
              id: true,
              email: true,
              username: true,
            },
          },
        },
        orderBy: [desc(withdrawals.createdAt)],
      });

      res.json({
        success: true,
        data: allWithdrawals,
      });
    } catch (error) {
      console.error("Get admin withdrawals error:", error);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  }
);

// PATCH /api/admin/withdrawal/:id/approve - Admin approves/rejects withdrawal
router.patch("/admin/withdrawal/:id/approve", 
  authenticateToken,
  requirePermission(PERMISSIONS.MANAGE_WITHDRAWALS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const withdrawalId = parseInt(req.params.id);
      const { action, adminNote } = req.body;

      const withdrawal = await db.query.withdrawals.findFirst({
        where: eq(withdrawals.id, withdrawalId),
        with: {
          user: true,
        },
      });

      if (!withdrawal) {
        return res.status(404).json({
          success: false,
          error: "Withdrawal request not found",
        });
      }

      if (withdrawal.status !== "pending") {
        return res.status(400).json({
          success: false,
          error: "Withdrawal has already been processed",
        });
      }

      if (action === "approve") {
        // Deduct amount + fee from user's wallet
        const totalDeduction = withdrawal.amount + (withdrawal.fee || 0);
        
        const wallet = await db.query.wallets.findFirst({
          where: eq(wallets.userId, withdrawal.userId),
        });

        if (!wallet || (wallet.balance || 0) < totalDeduction) {
          return res.status(400).json({
            success: false,
            error: "Insufficient wallet balance",
          });
        }

        // Update wallet and withdrawal status
        await db.transaction(async (tx) => {
          await tx
            .update(wallets)
            .set({
              balance: (wallet.balance || 0) - totalDeduction,
              updatedAt: new Date(),
            })
            .where(eq(wallets.userId, withdrawal.userId));

          await tx
            .update(withdrawals)
            .set({
              status: "approved",
              adminNote,
              updatedAt: new Date(),
            })
            .where(eq(withdrawals.id, withdrawalId));
        });

        res.json({
          success: true,
          message: "Withdrawal approved successfully",
          data: {
            withdrawalId,
            amount: withdrawal.amount,
            fee: withdrawal.fee,
            status: "approved",
          },
        });
      } else {
        // Reject withdrawal
        await db
          .update(withdrawals)
          .set({
            status: "rejected",
            adminNote,
            updatedAt: new Date(),
          })
          .where(eq(withdrawals.id, withdrawalId));

        res.json({
          success: true,
          message: "Withdrawal rejected",
          data: {
            withdrawalId,
            status: "rejected",
          },
        });
      }
    } catch (error) {
      console.error("Withdrawal approval error:", error);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  }
);

export default router;