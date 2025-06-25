import { db } from "../db";
import { deposits, xnrtWallets, users } from "../../shared/schema";
import { eq } from "drizzle-orm";

// User submits deposit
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
      status: "pending",
    })
    .returning();

  return deposit;
};

// Get all deposits by current user
export const getUserDeposits = (userId: number) =>
  db.select().from(deposits).where(eq(deposits.userId, userId));

// Admin: get only pending deposits
export const getPendingDeposits = () =>
  db
    .select({
      id: deposits.id,
      userId: deposits.userId,
      walletAddress: deposits.walletAddress,
      txHash: deposits.txHash,
      amountUSDT: deposits.amountUSDT,
      xnrtCredited: deposits.xnrtCredited,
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

// Admin: get all deposits
export const getAllDeposits = () =>
  db
    .select({
      id: deposits.id,
      userId: deposits.userId,
      walletAddress: deposits.walletAddress,
      txHash: deposits.txHash,
      amountUSDT: deposits.amountUSDT,
      xnrtCredited: deposits.xnrtCredited,
      status: deposits.status,
      createdAt: deposits.createdAt,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(deposits)
    .leftJoin(users, eq(deposits.userId, users.id));

// Admin: approve deposit
export const approveDeposit = async (depositId: number) => {
  const [deposit] = await db
    .select()
    .from(deposits)
    .where(eq(deposits.id, depositId));

  if (!deposit) throw new Error("Deposit not found");
  if (deposit.status !== "pending")
    throw new Error("Deposit already processed");

  const creditedXNRT = deposit.amountUSDT * 100;

  // Credit or update user's wallet
  await db
    .insert(xnrtWallets)
    .values({ userId: deposit.userId, balance: creditedXNRT })
    .onConflictDoUpdate({
      target: xnrtWallets.userId,
      set: { balance: db.raw(`balance + ${creditedXNRT}`) },
    });

  // Update deposit status and credit field
  await db
    .update(deposits)
    .set({
      status: "approved",
      xnrtCredited: creditedXNRT,
    })
    .where(eq(deposits.id, depositId));
};

// Admin: reject deposit
export const rejectDeposit = (depositId: number) =>
  db
    .update(deposits)
    .set({ status: "rejected" })
    .where(eq(deposits.id, depositId));
