import { Request, Response } from "express";
import * as depositService from "../services/depositService";

export class DepositController {
  static async createDeposit(req: Request, res: Response) {
    try {
      const { walletAddress, txHash, amountUSDT } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      if (!walletAddress || !txHash || !amountUSDT) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const deposit = await depositService.createDeposit(
        userId,
        walletAddress,
        txHash,
        Number(amountUSDT),
      );
      res.status(201).json({ success: true, deposit });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async getUserDeposits(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const deposits = await depositService.getUserDeposits(userId);
      res.json({ success: true, deposits });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getPendingDeposits(req: Request, res: Response) {
    try {
      const deposits = await depositService.getPendingDeposits();
      res.json({ success: true, deposits });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getAllDeposits(req: Request, res: Response) {
    try {
      const deposits = await depositService.getAllDeposits();
      res.json({ success: true, deposits });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  static async approveDeposit(req: Request, res: Response) {
    try {
      const { depositId } = req.body;
      if (!depositId) {
        return res.status(400).json({ message: "Deposit ID is required" });
      }

      await depositService.approveDeposit(Number(depositId));
      res.json({
        success: true,
        message: "Deposit approved and XNRT credited",
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async rejectDeposit(req: Request, res: Response) {
    try {
      const { depositId } = req.body;
      if (!depositId) {
        return res.status(400).json({ message: "Deposit ID is required" });
      }

      await depositService.rejectDeposit(Number(depositId));
      res.json({ success: true, message: "Deposit rejected" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
