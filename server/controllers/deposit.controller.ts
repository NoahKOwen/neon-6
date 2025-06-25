// server/controllers/deposit.controller.ts
import { Request, Response } from "express";
import * as depositService from "../services/depositService";

export const createDeposit = async (req: Request, res: Response) => {
  const { walletAddress, txHash, amountUSDT } = req.body;
  const userId = req.user.id;

  try {
    const deposit = await depositService.createDeposit(userId, walletAddress, txHash, amountUSDT);
    res.status(201).json(deposit);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getMyDeposits = async (req: Request, res: Response) => {
  const userId = req.user.id;
  const deposits = await depositService.getUserDeposits(userId);
  res.json(deposits);
};

export const getAllDeposits = async (_: Request, res: Response) => {
  const deposits = await depositService.getAllDeposits();
  res.json(deposits);
};

export const getPendingDeposits = async (_: Request, res: Response) => {
  const deposits = await depositService.getPendingDeposits();
  res.json(deposits);
};

export const approveDeposit = async (req: Request, res: Response) => {
  const { depositId } = req.body;
  try {
    await depositService.approveDeposit(depositId);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const rejectDeposit = async (req: Request, res: Response) => {
  const { depositId } = req.body;
  await depositService.rejectDeposit(depositId);
  res.json({ success: true });
};
