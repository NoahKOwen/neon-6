import { db } from "../db";
import { users, deposits, miningSessions } from "@shared/schema";
import { eq, gte, count, sql } from "drizzle-orm";

export interface SuspiciousActivity {
  userId: number;
  userEmail: string;
  activityType: string;
  description: string;
  count: number;
  timeframe: string;
  severity: "low" | "medium" | "high";
}

export async function detectSuspiciousActivities(): Promise<
  SuspiciousActivity[]
> {
  const suspiciousActivities: SuspiciousActivity[] = [];
  const now = new Date();

  try {
    // 1. More than 3 deposits within 1 minute
    const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);

    const rapidDeposits = await db
      .select({
        userId: deposits.userId,
        userEmail: users.email,
        depositCount: count(deposits.id),
      })
      .from(deposits)
      .innerJoin(users, eq(deposits.userId, users.id))
      .where(gte(deposits.createdAt, oneMinuteAgo))
      .groupBy(deposits.userId, users.email)
      .having(sql`count(${deposits.id}) > 3`);

    rapidDeposits.forEach((activity) => {
      suspiciousActivities.push({
        userId: activity.userId,
        userEmail: activity.userEmail,
        activityType: "rapid_deposits",
        description: `${activity.depositCount} deposits within 1 minute`,
        count: Number(activity.depositCount),
        timeframe: "1 minute",
        severity: "high",
      });
    });

    // 2. More than 5 referrals in 1 hour
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const rapidReferrals = await db
      .select({
        referrerId: users.id,
        referrerEmail: users.email,
        referralCount: count(sql`referred_users.id`),
      })
      .from(users)
      .leftJoin(
        sql`users as referred_users`,
        sql`referred_users.referred_by = ${users.id}`,
      )
      .where(gte(sql`referred_users.created_at`, oneHourAgo))
      .groupBy(users.id, users.email)
      .having(sql`count(referred_users.id) > 5`);

    rapidReferrals.forEach((activity) => {
      if (activity.referrerId) {
        suspiciousActivities.push({
          userId: activity.referrerId,
          userEmail: activity.referrerEmail,
          activityType: "rapid_referrals",
          description: `${activity.referralCount} referrals within 1 hour`,
          count: Number(activity.referralCount),
          timeframe: "1 hour",
          severity: "medium",
        });
      }
    });

    // 3. Mining > 15 XNRT in 3 hours (suspicious mining rewards)
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);

    const excessiveMining = await db
      .select({
        userId: miningSessions.userId,
        userEmail: users.email,
        totalRewards: sql<number>`sum(${miningSessions.totalReward})`,
        sessionCount: count(miningSessions.id),
      })
      .from(miningSessions)
      .innerJoin(users, eq(miningSessions.userId, users.id))
      .where(gte(miningSessions.createdAt, threeHoursAgo))
      .groupBy(miningSessions.userId, users.email)
      .having(sql`sum(${miningSessions.totalReward}) > 15`);

    excessiveMining.forEach((activity) => {
      suspiciousActivities.push({
        userId: activity.userId,
        userEmail: activity.userEmail,
        activityType: "excessive_mining",
        description: `${Number(activity.totalRewards)} XNRT mined in 3 hours (${Number(activity.sessionCount)} sessions)`,
        count: Number(activity.totalRewards),
        timeframe: "3 hours",
        severity: "medium",
      });
    });

    // 4. Multiple failed login attempts (if we had login tracking)
    // This would require additional login_attempts table

    // 5. Unusual wallet activity patterns
    const largeWithdrawals = await db
      .select({
        userId: sql<number>`withdrawals.user_id`,
        userEmail: users.email,
        withdrawalCount: count(sql`withdrawals.id`),
        totalAmount: sql<number>`sum(withdrawals.amount)`,
      })
      .from(sql`withdrawals`)
      .innerJoin(users, sql`withdrawals.user_id = ${users.id}`)
      .where(gte(sql`withdrawals.created_at`, oneHourAgo))
      .groupBy(sql`withdrawals.user_id`, users.email)
      .having(
        sql`sum(withdrawals.amount) > 50000 OR count(withdrawals.id) > 10`,
      );

    largeWithdrawals.forEach((activity) => {
      const severity =
        Number(activity.totalAmount) > 100000 ? "high" : "medium";
      suspiciousActivities.push({
        userId: activity.userId,
        userEmail: activity.userEmail,
        activityType: "unusual_withdrawals",
        description: `${Number(activity.totalAmount)} XNRT withdrawal requests (${Number(activity.withdrawalCount)} requests) in 1 hour`,
        count: Number(activity.totalAmount),
        timeframe: "1 hour",
        severity,
      });
    });

    return suspiciousActivities;
  } catch (error) {
    console.error("Error detecting suspicious activities:", error);
    return [];
  }
}

export async function flagSuspiciousUser(
  userId: number,
  reason: string,
): Promise<boolean> {
  try {
    // In a real implementation, you might want to add a 'flagged' field to users table
    // or create a separate suspicious_activities table
    console.log(`User ${userId} flagged for suspicious activity: ${reason}`);

    // For now, we'll just log it. In production, you might:
    // 1. Add to a flagged_users table
    // 2. Send notification to admins
    // 3. Temporarily restrict account
    // 4. Require additional verification

    return true;
  } catch (error) {
    console.error("Error flagging suspicious user:", error);
    return false;
  }
}
