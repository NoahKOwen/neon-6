import { Router, Response } from "express";
import { db } from "../db";
import {
  loans,
  loyaltyScores,
  kycSubmissions,
  xnrtWallets,
} from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Constants
const LOYALTY_THRESHOLD = 50;
const LOAN_MULTIPLIER = 10; // Max loan = loyaltyScore × 10

// Validation schemas
const loanRequestSchema = z.object({
  amountRequested: z.number().min(100, "Minimum loan amount is 100 XNRT"),
});

const adminLoanUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

// POST /api/loan/request - Request loan based on loyalty score
router.post(
  "/request",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { amountRequested } = loanRequestSchema.parse(req.body);
      const userId = req.user!.userId;

      // Check KYC status
      const [kycStatus] = await db
        .select()
        .from(kycSubmissions)
        .where(eq(kycSubmissions.userId, userId));

      if (!kycStatus || kycStatus.status !== "approved") {
        return res
          .status(400)
          .json({ error: "KYC verification required for loan requests" });
      }

      // Check loyalty score
      const [loyaltyScore] = await db
        .select()
        .from(loyaltyScores)
        .where(eq(loyaltyScores.userId, userId));

      if (!loyaltyScore || loyaltyScore.totalScore < LOYALTY_THRESHOLD) {
        return res.status(400).json({
          error: `Minimum loyalty score of ${LOYALTY_THRESHOLD} required for loans`,
          currentScore: loyaltyScore?.totalScore || 0,
          required: LOYALTY_THRESHOLD,
        });
      }

      // Calculate maximum loan amount
      const maxLoanAmount = loyaltyScore.totalScore * LOAN_MULTIPLIER;

      if (amountRequested > maxLoanAmount) {
        return res.status(400).json({
          error: "Requested amount exceeds maximum loan limit",
          requested: amountRequested,
          maxAllowed: maxLoanAmount,
          loyaltyScore: loyaltyScore.totalScore,
        });
      }

      // Check for existing pending loan
      const [existingLoan] = await db
        .select()
        .from(loans)
        .where(and(eq(loans.userId, userId), eq(loans.status, "pending")));

      if (existingLoan) {
        return res
          .status(400)
          .json({ error: "You already have a pending loan request" });
      }

      // Create loan request
      const [loan] = await db
        .insert(loans)
        .values({
          userId,
          amountRequested,
          status: "pending",
        })
        .returning();

      res.json({
        message: "Loan request submitted successfully",
        loan: {
          id: loan.id,
          amountRequested: loan.amountRequested,
          status: loan.status,
          maxAllowed: maxLoanAmount,
          loyaltyScore: loyaltyScore.totalScore,
          createdAt: loan.createdAt,
        },
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Loan request error:", error);
      res.status(500).json({ error: "Failed to process loan request" });
    }
  },
);

// GET /api/loan/history - Get user's loan history
router.get(
  "/history",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const userLoans = await db
        .select()
        .from(loans)
        .where(eq(loans.userId, userId))
        .orderBy(loans.createdAt);

      res.json({ loans: userLoans });
    } catch (error) {
      console.error("Get loan history error:", error);
      res.status(500).json({ error: "Failed to fetch loan history" });
    }
  },
);

// GET /api/loan/eligibility - Check loan eligibility
router.get(
  "/eligibility",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      // Check KYC status
      const [kycStatus] = await db
        .select()
        .from(kycSubmissions)
        .where(eq(kycSubmissions.userId, userId));

      // Check loyalty score
      const [loyaltyScore] = await db
        .select()
        .from(loyaltyScores)
        .where(eq(loyaltyScores.userId, userId));

      const isKycApproved = kycStatus?.status === "approved";
      const currentScore = loyaltyScore?.totalScore || 0;
      const meetsLoyaltyThreshold = currentScore >= LOYALTY_THRESHOLD;
      const maxLoanAmount = meetsLoyaltyThreshold
        ? currentScore * LOAN_MULTIPLIER
        : 0;

      res.json({
        eligible: isKycApproved && meetsLoyaltyThreshold,
        kycStatus: kycStatus?.status || "not_submitted",
        loyaltyScore: currentScore,
        loyaltyThreshold: LOYALTY_THRESHOLD,
        maxLoanAmount,
        requirements: {
          kycApproved: isKycApproved,
          loyaltyScoreMet: meetsLoyaltyThreshold,
        },
      });
    } catch (error) {
      console.error("Check loan eligibility error:", error);
      res.status(500).json({ error: "Failed to check loan eligibility" });
    }
  },
);

export default router;
