
import { eq, sql, and } from "drizzle-orm";
import { db } from "../db";
import { withdrawals, xnrtWallets, users } from "../../shared/schema";

export class WithdrawalService {
  async createWithdrawalRequest(userId: number, amount: number) {
    return await db.transaction(async (tx) => {
      // Create withdrawal record
      const [withdrawal] = await tx
        .insert(withdrawals)
        .values({
          userId,
          amount,
          status: "pending"
        })
        .returning();

      return withdrawal;
    });
  }

  async updateWithdrawalStatus(
    withdrawalId: number, 
    status: string, 
    adminNote?: string, 
    adminUserId?: number
  ) {
    return await db.transaction(async (tx) => {
      // Update withdrawal status
      const [withdrawal] = await tx
        .update(withdrawals)
        .set({
          status,
          adminNote,
          updatedAt: new Date()
        })
        .where(eq(withdrawals.id, withdrawalId))
        .returning();

      // If approved, deduct from user balance
      if (status === "approved") {
        await tx
          .update(xnrtWallets)
          .set({
            balance: sql`${xnrtWallets.balance} - ${withdrawal.amount}`
          })
          .where(eq(xnrtWallets.userId, withdrawal.userId));
      }

      return withdrawal;
    });
  }

  async getWithdrawalStats() {
    const [stats] = await db
      .select({
        totalPending: sql<number>`count(case when ${withdrawals.status} = 'pending' then 1 end)`,
        totalApproved: sql<number>`count(case when ${withdrawals.status} = 'approved' then 1 end)`,
        totalRejected: sql<number>`count(case when ${withdrawals.status} = 'rejected' then 1 end)`,
        totalAmount: sql<number>`sum(case when ${withdrawals.status} = 'approved' then ${withdrawals.amount} else 0 end)`,
        pendingAmount: sql<number>`sum(case when ${withdrawals.status} = 'pending' then ${withdrawals.amount} else 0 end)`
      })
      .from(withdrawals);

    return stats;
  }

  async getUserWithdrawalHistory(userId: number, limit: number = 10) {
    return await db
      .select()
      .from(withdrawals)
      .where(eq(withdrawals.userId, userId))
      .orderBy(sql`${withdrawals.createdAt} desc`)
      .limit(limit);
  }
}

export const withdrawalService = new WithdrawalService();
