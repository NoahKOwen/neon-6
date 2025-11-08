import { API } from "../api";

export interface CreateDepositRequest {
  walletAddress: string;
  txHash: string;
  amountUSDT: number;
}

export interface Deposit {
  id: number;
  walletAddress: string;
  txHash: string;
  amountUSDT: number;
  xnrtCredited: number;
  status: string;
  createdAt: string;
}

/**
 * Create a new deposit
 */
export const createDeposit = async (data: CreateDepositRequest): Promise<Deposit> => {
  const response = await API.post("/deposit", data);
  return response.data;
};

/**
 * Get user's deposits
 */
export const getUserDeposits = async (): Promise<Deposit[]> => {
  const response = await API.get("/deposit/my");
  return response.data;
};

/**
 * Get all deposits (admin only)
 */
export const getAllDeposits = async (): Promise<Deposit[]> => {
  const response = await API.get("/deposit");
  return response.data;
};

/**
 * Get pending deposits (admin only)
 */
export const getPendingDeposits = async (): Promise<Deposit[]> => {
  const response = await API.get("/deposit/pending");
  return response.data;
};

/**
 * Approve a deposit (admin only)
 */
export const approveDeposit = async (depositId: number): Promise<void> => {
  await API.post("/deposit/approve", { depositId });
};

/**
 * Reject a deposit (admin only)
 */
export const rejectDeposit = async (depositId: number): Promise<void> => {
  await API.post("/deposit/reject", { depositId });
};