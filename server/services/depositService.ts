
import { db } from "../db";
import { deposits, users, xnrtWallets } from "../../shared/schema";
import { eq, sql } from "drizzle-orm";
import { ReferralService } from "./referral.service";

/**
 * Creates a new deposit entry after checking for duplicate txHash.
 */
export const createDeposit = async (
  userId: number,
  walletAddress: string,
  txHash: string,
  amountUSDT: number,
) => {
  const existing = await db
    .select()
    .from(deposits)
    .where(eq(deposits.txHash, txHash));

  if (existing.length > 0) {
    throw new Error("Transaction already submitted");
  }

  const [deposit] = await db
    .insert(deposits)
    .values({
      userId,
      walletAddress,
      txHash,
      amountUSDT,
    })
    .returning();

  return deposit;
};

/**
 * Returns all deposits made by a specific user.
 */
export const getUserDeposits = (userId: number) =>
  db.select().from(deposits).where(eq(deposits.userId, userId));

/**
 * Returns all pending deposits along with the user who submitted them.
 */
export const getPendingDeposits = () =>
  db
    .select({
      id: deposits.id,
      userId: deposits.userId,
      walletAddress: deposits.walletAddress,
      txHash: deposits.txHash,
      amountUSDT: deposits.amountUSDT,
      xnrtIssued: deposits.xnrtIssued,
      status: deposits.status,
      createdAt: deposits.createdAt,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(deposits)
    .leftJoin(users, eq(deposits.userId, users.id))
    .where(eq(deposits.status, "pending"));

/**
 * Returns all deposit records for admin panel.
 */
export const getAllDeposits = () =>
  db
    .select({
      id: deposits.id,
      userId: deposits.userId,
      walletAddress: deposits.walletAddress,
      txHash: deposits.txHash,
      amountUSDT: deposits.amountUSDT,
      xnrtIssued: deposits.xnrtIssued,
      status: deposits.status,
      createdAt: deposits.createdAt,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(deposits)
    .leftJoin(users, eq(deposits.userId, users.id));

/**
 * Approves a deposit, credits XNRT to the user's wallet, and distributes referral rewards.
 */
export const approveDeposit = async (depositId: number) => {
  const [deposit] = await db
    .select()
    .from(deposits)
    .where(eq(deposits.id, depositId));

  if (!deposit || deposit.status !== "pending") {
    throw new Error("Invalid or already processed deposit");
  }

  const creditedXnrt = deposit.amountUSDT * 100;

  // Use transaction to ensure atomicity
  await db.transaction(async (tx) => {
    // Credit XNRT to user's wallet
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

    // Update deposit status and record XNRT issued
    await tx
      .update(deposits)
      .set({
        status: "approved",
        xnrtIssued: creditedXnrt, // Use the correct column name
      })
      .where(eq(deposits.id, depositId));
  });

  // Distribute referral rewards after deposit approval
  try {
    await ReferralService.distributeReferralReward(depositId);
    console.log(`✅ Deposit ${depositId} approved and referral rewards distributed`);
  } catch (error) {
    console.error(`⚠️ Deposit ${depositId} approved but referral reward distribution failed:`, error);
    // Don't throw error here as the deposit approval should still succeed
    // The referral distribution can be retried manually if needed
  }
};

/**
 * Rejects a deposit without crediting anything.
 */
export const rejectDeposit = async (depositId: number) => {
  await db
    .update(deposits)
    .set({ status: "rejected" })
    .where(eq(deposits.id, depositId));
};
