import { Router, Response } from "express";
import { db } from "../db";
import {
  users,
  deposits,
  xnrtWallets,
  stakes,
  withdrawals,
  loans,
  kycSubmissions,
  tasks,
  miningSessions,
  loyaltyScores,
} from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq, count, sum, sql } from "drizzle-orm";
import { z } from "zod";
import { detectSuspiciousActivities } from "../utils/suspicious";

const router = Router();

// Admin middleware
const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: Function,
) => {
  if (
    req.user!.email !== "admin@xnrt.app" &&
    req.user!.email !== "company@xnrt.app"
  ) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

// Validation schemas
const adminLoanUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

const adminTaskUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

// POST /api/admin/loan/approve/:id - Approve/reject loan
router.post(
  "/loan/approve/:id",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const loanId = parseInt(req.params.id);
      const { status, adminNote } = adminLoanUpdateSchema.parse(req.body);

      // Get loan details
      const [loan] = await db.select().from(loans).where(eq(loans.id, loanId));

      if (!loan) {
        return res.status(404).json({ error: "Loan not found" });
      }

      if (loan.status !== "pending") {
        return res.status(400).json({ error: "Loan already processed" });
      }

      // Update loan status
      const [updatedLoan] = await db
        .update(loans)
        .set({
          status,
          adminNote,
          updatedAt: new Date(),
        })
        .where(eq(loans.id, loanId))
        .returning();

      // If approved, add amount to user's wallet
      if (status === "approved") {
        const [wallet] = await db
          .select()
          .from(xnrtWallets)
          .where(eq(xnrtWallets.userId, loan.userId));

        if (wallet) {
          await db
            .update(xnrtWallets)
            .set({ balance: (wallet.balance || 0) + loan.amountRequested })
            .where(eq(xnrtWallets.userId, loan.userId));
        }
      }

      res.json({
        message: `Loan ${status} successfully`,
        loan: updatedLoan,
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Admin loan update error:", error);
      res.status(500).json({ error: "Failed to update loan" });
    }
  },
);

// POST /api/admin/tasks/:id/approve - Approve/reject task
router.post(
  "/tasks/:id/approve",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const { status, adminNote } = adminTaskUpdateSchema.parse(req.body);

      // Get task details
      const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));

      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }

      if (task.status !== "pending") {
        return res.status(400).json({ error: "Task already processed" });
      }

      // Update task status
      const [updatedTask] = await db
        .update(tasks)
        .set({
          status,
          adminNote,
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, taskId))
        .returning();

      // If approved, add reward to user's wallet
      if (status === "approved") {
        const [wallet] = await db
          .select()
          .from(xnrtWallets)
          .where(eq(xnrtWallets.userId, task.userId));

        if (wallet) {
          await db
            .update(xnrtWallets)
            .set({ balance: (wallet.balance || 0) + (task.reward || 0) })
            .where(eq(xnrtWallets.userId, task.userId));
        }
      }

      res.json({
        message: `Task ${status} successfully`,
        task: updatedTask,
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Admin task update error:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  },
);

// GET /api/admin/suspicious - Get suspicious activities
router.get(
  "/suspicious",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const suspiciousActivities = await detectSuspiciousActivities();

      res.json({
        activities: suspiciousActivities,
        count: suspiciousActivities.length,
        severityBreakdown: {
          high: suspiciousActivities.filter((a) => a.severity === "high")
            .length,
          medium: suspiciousActivities.filter((a) => a.severity === "medium")
            .length,
          low: suspiciousActivities.filter((a) => a.severity === "low").length,
        },
      });
    } catch (error) {
      console.error("Get suspicious activities error:", error);
      res.status(500).json({ error: "Failed to fetch suspicious activities" });
    }
  },
);

// GET /api/admin/summary - Admin dashboard analytics
router.get(
  "/summary",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Get comprehensive platform statistics
      const [totalUsers] = await db.select({ count: count() }).from(users);

      const [totalDeposits] = await db
        .select({
          total: sum(deposits.amountUSDT),
          count: count(),
        })
        .from(deposits)
        .where(eq(deposits.status, "completed"));

      const [totalXNRTIssued] = await db
        .select({
          total: sum(deposits.xnrtIssued),
        })
        .from(deposits)
        .where(eq(deposits.status, "completed"));

      const [activeStakes] = await db
        .select({
          count: count(),
        })
        .from(stakes);

      const [pendingWithdrawals] = await db
        .select({
          count: count(),
          amount: sum(withdrawals.amount),
        })
        .from(withdrawals)
        .where(eq(withdrawals.status, "pending"));

      const [pendingLoans] = await db
        .select({
          count: count(),
          amount: sum(loans.amountRequested),
        })
        .from(loans)
        .where(eq(loans.status, "pending"));

      const [pendingKYC] = await db
        .select({
          count: count(),
        })
        .from(kycSubmissions)
        .where(eq(kycSubmissions.status, "pending"));

      const [pendingTasks] = await db
        .select({
          count: count(),
        })
        .from(tasks)
        .where(eq(tasks.status, "pending"));

      const [totalMiningRewards] = await db
        .select({
          total: sum(miningSessions.totalReward),
        })
        .from(miningSessions)
        .where(eq(miningSessions.status, "claimed"));

      // Platform health indicators
      const lastLoyaltyUpdate = await db
        .select({
          lastUpdate: sql<Date>`max(${loyaltyScores.lastUpdated})`,
        })
        .from(loyaltyScores);

      const recentActivity = {
        depositsLast24h: await db
          .select({ count: count() })
          .from(deposits)
          .where(sql`${deposits.createdAt} >= now() - interval '24 hours'`),

        newUsersLast24h: await db
          .select({ count: count() })
          .from(users)
          .where(sql`${users.createdAt} >= now() - interval '24 hours'`),

        miningSessionsLast24h: await db
          .select({ count: count() })
          .from(miningSessions)
          .where(
            sql`${miningSessions.createdAt} >= now() - interval '24 hours'`,
          ),
      };

      res.json({
        summary: {
          totalUsers: Number(totalUsers?.count) || 0,
          totalDepositsUSDT: Number(totalDeposits?.total) || 0,
          totalDepositsCount: Number(totalDeposits?.count) || 0,
          totalXNRTIssued: Number(totalXNRTIssued?.total) || 0,
          activeStakes: Number(activeStakes?.count) || 0,
          totalMiningRewards: Number(totalMiningRewards?.total) || 0,
        },
        pending: {
          withdrawals: {
            count: Number(pendingWithdrawals?.count) || 0,
            totalAmount: Number(pendingWithdrawals?.amount) || 0,
          },
          loans: {
            count: Number(pendingLoans?.count) || 0,
            totalAmount: Number(pendingLoans?.amount) || 0,
          },
          kycSubmissions: Number(pendingKYC?.count) || 0,
          tasks: Number(pendingTasks?.count) || 0,
        },
        platformHealth: {
          lastLoyaltyUpdate: lastLoyaltyUpdate[0]?.lastUpdate || null,
          cronJobStatus: "active", // In real implementation, check actual cron status
          systemUptime: process.uptime(),
        },
        recentActivity: {
          depositsLast24h:
            Number(recentActivity.depositsLast24h[0]?.count) || 0,
          newUsersLast24h:
            Number(recentActivity.newUsersLast24h[0]?.count) || 0,
          miningSessionsLast24h:
            Number(recentActivity.miningSessionsLast24h[0]?.count) || 0,
        },
      });
    } catch (error) {
      console.error("Admin summary error:", error);
      res.status(500).json({ error: "Failed to fetch admin summary" });
    }
  },
);

// GET /api/admin/loans - Get all loan requests
router.get(
  "/loans",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const allLoans = await db
        .select({
          id: loans.id,
          userId: loans.userId,
          userEmail: users.email,
          amountRequested: loans.amountRequested,
          status: loans.status,
          reason: loans.reason,
          adminNote: loans.adminNote,
          createdAt: loans.createdAt,
          updatedAt: loans.updatedAt,
        })
        .from(loans)
        .innerJoin(users, eq(loans.userId, users.id))
        .orderBy(loans.createdAt);

      res.json({ loans: allLoans });
    } catch (error) {
      console.error("Admin get loans error:", error);
      res.status(500).json({ error: "Failed to fetch loans" });
    }
  },
);

// GET /api/admin/tasks - Get all task submissions
router.get(
  "/tasks",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const allTasks = await db
        .select({
          id: tasks.id,
          userId: tasks.userId,
          userEmail: users.email,
          description: tasks.description,
          proofUrl: tasks.proofUrl,
          status: tasks.status,
          reward: tasks.reward,
          adminNote: tasks.adminNote,
          createdAt: tasks.createdAt,
          updatedAt: tasks.updatedAt,
        })
        .from(tasks)
        .innerJoin(users, eq(tasks.userId, users.id))
        .orderBy(tasks.createdAt);

      res.json({ tasks: allTasks });
    } catch (error) {
      console.error("Admin get tasks error:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  },
);

export default router;
