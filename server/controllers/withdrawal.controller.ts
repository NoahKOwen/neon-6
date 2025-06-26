
import { Request, Response } from "express";
import { eq, desc, and } from "drizzle-orm";
import { db } from "../db";
import { withdrawals, xnrtWallets } from "../../shared/schema";
import { AuthenticatedRequest } from "../middleware/auth";
import { withdrawalService } from "../services/withdrawal.service";

export const createWithdrawal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amount } = req.body;
    const userId = req.user!.userId;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid withdrawal amount" });
    }

    // Check user balance
    const wallet = await db.select().from(xnrtWallets).where(eq(xnrtWallets.userId, userId)).limit(1);
    
    if (!wallet.length || wallet[0].balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Create withdrawal request
    const result = await withdrawalService.createWithdrawalRequest(userId, amount);
    
    res.status(201).json({
      message: "Withdrawal request created successfully",
      data: result
    });
  } catch (error) {
    console.error("Error creating withdrawal:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserWithdrawals = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    
    const userWithdrawals = await db
      .select()
      .from(withdrawals)
      .where(eq(withdrawals.userId, userId))
      .orderBy(desc(withdrawals.createdAt));

    res.json({
      success: true,
      data: userWithdrawals
    });
  } catch (error) {
    console.error("Error fetching user withdrawals:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllWithdrawals = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = db.select().from(withdrawals);
    
    if (status) {
      query = query.where(eq(withdrawals.status, status as string));
    }
    
    const allWithdrawals = await query
      .orderBy(desc(withdrawals.createdAt))
      .limit(Number(limit))
      .offset((Number(page) - 1) * Number(limit));

    res.json({
      success: true,
      data: allWithdrawals,
      pagination: {
        page: Number(page),
        limit: Number(limit)
      }
    });
  } catch (error) {
    console.error("Error fetching all withdrawals:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateWithdrawalStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;
    
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await withdrawalService.updateWithdrawalStatus(
      Number(id),
      status,
      adminNote,
      req.user!.userId
    );

    res.json({
      message: `Withdrawal ${status} successfully`,
      data: result
    });
  } catch (error) {
    console.error("Error updating withdrawal status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getWithdrawalStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = await withdrawalService.getWithdrawalStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error("Error fetching withdrawal stats:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
