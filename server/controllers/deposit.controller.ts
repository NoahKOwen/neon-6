
import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { DepositService } from "../services/depositService";
import { z } from "zod";

// Validation schemas
const createDepositSchema = z.object({
  walletAddress: z.string().min(1, "Wallet address is required"),
  txHash: z.string().min(1, "Transaction hash is required"),
  amountUSDT: z.number().min(1, "Amount must be at least 1 USDT"),
});

const approveDepositSchema = z.object({
  depositId: z.number().min(1, "Deposit ID is required"),
});

export class DepositController {
  // Create deposit (user)
  static async createDeposit(req: AuthenticatedRequest, res: Response) {
    try {
      const validatedData = createDepositSchema.parse(req.body);
      const userId = req.user!.userId;

      const deposit = await DepositService.createDeposit({
        userId,
        ...validatedData,
      });

      res.status(201).json({
        message: "Deposit submitted successfully. Awaiting admin approval.",
        deposit: {
          id: deposit.id,
          walletAddress: deposit.walletAddress,
          txHash: deposit.txHash,
          amountUSDT: deposit.amountUSDT,
          status: deposit.status,
          createdAt: deposit.createdAt,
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

      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      console.error("Create deposit error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  // Get user deposits
  static async getUserDeposits(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const deposits = await DepositService.getUserDeposits(userId);

      res.json({ deposits });
    } catch (error) {
      console.error("Get user deposits error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  // Get pending deposits (admin)
  static async getPendingDeposits(req: AuthenticatedRequest, res: Response) {
    try {
      const deposits = await DepositService.getPendingDeposits();
      res.json({ deposits });
    } catch (error) {
      console.error("Get pending deposits error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  // Get all deposits (admin)
  static async getAllDeposits(req: AuthenticatedRequest, res: Response) {
    try {
      const deposits = await DepositService.getAllDeposits();
      res.json({ deposits });
    } catch (error) {
      console.error("Get all deposits error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  // Approve deposit (admin)
  static async approveDeposit(req: AuthenticatedRequest, res: Response) {
    try {
      const validatedData = approveDepositSchema.parse(req.body);
      const adminId = req.user!.userId;

      const result = await DepositService.approveDeposit({
        depositId: validatedData.depositId,
        adminId,
      });

      res.json({
        message: "Deposit approved successfully",
        xnrtCredited: result.xnrtCredited,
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

      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      console.error("Approve deposit error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  // Reject deposit (admin)
  static async rejectDeposit(req: AuthenticatedRequest, res: Response) {
    try {
      const validatedData = approveDepositSchema.parse(req.body);
      const adminId = req.user!.userId;

      await DepositService.rejectDeposit(validatedData.depositId, adminId);

      res.json({ message: "Deposit rejected successfully" });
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

      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      console.error("Reject deposit error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
}
