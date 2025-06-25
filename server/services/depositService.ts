
import { db } from "../db";
import { deposits, xnrtWallets, users } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { distributeReferralRewards } from "../utils/referral";

export interface CreateDepositData {
  userId: number;
  walletAddress: string;
  txHash: string;
  amountUSDT: number;
}

export interface ApproveDepositData {
  depositId: number;
  adminId: number;
}

export class DepositService {
  // Create new deposit (user submits)
  static async createDeposit(data: CreateDepositData) {
    const { userId, walletAddress, txHash, amountUSDT } = data;

    // Check if txHash already exists
    const existingDeposit = await db.query.deposits.findFirst({
      where: eq(deposits.txHash, txHash),
    });

    if (existingDeposit) {
      throw new Error("Transaction hash already exists");
    }

    const [deposit] = await db
      .insert(deposits)
      .values({
        userId,
        walletAddress,
        txHash,
        amountUSDT,
        status: "pending",
      })
      .returning();

    return deposit;
  }

  // Get user's deposits
  static async getUserDeposits(userId: number) {
    return await db
      .select()
      .from(deposits)
      .where(eq(deposits.userId, userId))
      .orderBy(desc(deposits.createdAt));
  }

  // Get all pending deposits (admin)
  static async getPendingDeposits() {
    return await db.query.deposits.findMany({
      where: eq(deposits.status, "pending"),
      with: {
        user: {
          columns: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: desc(deposits.createdAt),
    });
  }

  // Get all deposits (admin)
  static async getAllDeposits() {
    return await db.query.deposits.findMany({
      with: {
        user: {
          columns: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: desc(deposits.createdAt),
    });
  }

  // Approve deposit (admin)
  static async approveDeposit(data: ApproveDepositData) {
    const { depositId, adminId } = data;

    const deposit = await db.query.deposits.findFirst({
      where: eq(deposits.id, depositId),
    });

    if (!deposit) {
      throw new Error("Deposit not found");
    }

    if (deposit.status !== "pending") {
      throw new Error("Deposit is not pending");
    }

    const xnrtCredited = deposit.amountUSDT * 100; // 1 USDT = 100 XNRT

    // Start transaction
    await db.transaction(async (tx) => {
      // Update deposit status
      await tx
        .update(deposits)
        .set({
          status: "approved",
          xnrtCredited,
        })
        .where(eq(deposits.id, depositId));

      // Update or create user's XNRT wallet
      const existingWallet = await tx.query.xnrtWallets.findFirst({
        where: eq(xnrtWallets.userId, deposit.userId),
      });

      if (existingWallet) {
        await tx
          .update(xnrtWallets)
          .set({ balance: (existingWallet.balance || 0) + xnrtCredited })
          .where(eq(xnrtWallets.userId, deposit.userId));
      } else {
        await tx.insert(xnrtWallets).values({
          userId: deposit.userId,
          balance: xnrtCredited,
        });
      }

      // Distribute referral rewards
      await distributeReferralRewards(deposit.userId, deposit.amountUSDT);
    });

    return { success: true, xnrtCredited };
  }

  // Reject deposit (admin)
  static async rejectDeposit(depositId: number, adminId: number) {
    const deposit = await db.query.deposits.findFirst({
      where: eq(deposits.id, depositId),
    });

    if (!deposit) {
      throw new Error("Deposit not found");
    }

    if (deposit.status !== "pending") {
      throw new Error("Deposit is not pending");
    }

    await db
      .update(deposits)
      .set({ status: "rejected" })
      .where(eq(deposits.id, depositId));

    return { success: true };
  }
}
