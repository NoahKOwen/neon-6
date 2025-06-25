import { db } from "../db";
import { deposits, xnrtWallets, users } from "../../shared/schema";
import { eq } from "drizzle-orm";

export const createDeposit = async (userId: number, walletAddress: string, txHash: string, amountUSDT: number) => {
  const existing = await db.select().from(deposits).where(eq(deposits.txHash, txHash));
  if (existing.length > 0) throw new Error("Transaction already submitted");

  const [deposit] = await db.insert(deposits).values({ 
    userId, 
    walletAddress, 
    txHash, 
    amountUSDT 
  }).returning();

  return deposit;
};

export const getUserDeposits = (userId: number) => 
  db.select().from(deposits).where(eq(deposits.userId, userId));

export const getPendingDeposits = () => 
  db.select({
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
      email: users.email
    }
  })
  .from(deposits)
  .leftJoin(users, eq(deposits.userId, users.id))
  .where(eq(deposits.status, "pending"));

export const getAllDeposits = () => 
  db.select({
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
      email: users.email
    }
  })
  .from(deposits)
  .leftJoin(users, eq(deposits.userId, users.id));

export const approveDeposit = async (depositId: number) => {
  const [deposit] = await db.select().from(deposits).where(eq(deposits.id, depositId));
  if (!deposit || deposit.status !== "pending") throw new Error("Invalid deposit");

  const xnrt = deposit.amountUSDT * 100;

  // Create or update XNRT wallet
  await db
    .insert(xnrtWallets)
    .values({ userId: deposit.userId, balance: xnrt })
    .onConflictDoUpdate({
      target: xnrtWallets.userId,
      set: { balance: db.raw(`balance + ${xnrt}`) },
    });

  // Update deposit status
  await db
    .update(deposits)
    .set({ status: "approved", xnrtCredited: xnrt })
    .where(eq(deposits.id, depositId));
};

export const rejectDeposit = (depositId: number) => 
  db.update(deposits).set({ status: "rejected" }).where(eq(deposits.id, depositId));