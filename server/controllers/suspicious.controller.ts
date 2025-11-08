import { Request, Response } from "express";
import { db } from "../db";
import { 
  users, 
  deposits,
  miningSessions,
  referralRewards
} from "@shared/schema";
import { count, eq, gte, and, sql, desc } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

export const getSuspiciousActivities = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);
    
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    // 1. Unusual referral chains - users with too many direct referrals (>10)
    const unusualReferralChains = await db.execute(sql`
      SELECT 
        u.id as "userId", 
        u.email,
        COUNT(r.id) as "referralCount"
      FROM users u
      LEFT JOIN users r ON u.id = r.referred_by
      GROUP BY u.id, u.email
      HAVING COUNT(r.id) > 10
      ORDER BY COUNT(r.id) DESC
    `);

    // 2. High deposit volume in 1 hour - users with multiple deposits or high volume
    const highDepositVolume = await db
      .select({
        userId: deposits.userId,
        email: users.email,
        depositCount: count(),
        totalAmount: sql<number>`SUM(${deposits.amount})`,
      })
      .from(deposits)
      .leftJoin(users, eq(deposits.userId, users.id))
      .where(
        and(
          gte(deposits.createdAt, oneHourAgo),
          eq(deposits.status, "approved")
        )
      )
      .groupBy(deposits.userId, users.email)
      .having(sql`COUNT(*) > 3 OR SUM(${deposits.amount}) > 5000`)
      .orderBy(desc(sql`SUM(${deposits.amount})`));

    // 3. Mining abuse - too many sessions with ad boosts in 24 hours (>10)
    const miningAbuse = await db
      .select({
        userId: miningSessions.userId,
        email: users.email,
        sessionCount: count(),
        sessionsWithAds: sql<number>`COUNT(CASE WHEN ${miningSessions.adBoostPercent} > 0 THEN 1 END)`,
      })
      .from(miningSessions)
      .leftJoin(users, eq(miningSessions.userId, users.id))
      .where(gte(miningSessions.startTime, oneDayAgo))
      .groupBy(miningSessions.userId, users.email)
      .having(sql`COUNT(CASE WHEN ${miningSessions.adBoostPercent} > 0 THEN 1 END) > 10`)
      .orderBy(desc(sql`COUNT(CASE WHEN ${miningSessions.adBoostPercent} > 0 THEN 1 END)`));

    // 4. Multiple accounts from same IP (if we track IPs)
    // This would require IP tracking in the users table or login logs

    // 5. Rapid account creation - multiple accounts created in short time
    const rapidAccountCreation = await db
      .select({
        createdHour: sql<string>`DATE_TRUNC('hour', ${users.createdAt})`,
        accountCount: count(),
      })
      .from(users)
      .where(gte(users.createdAt, oneDayAgo))
      .groupBy(sql`DATE_TRUNC('hour', ${users.createdAt})`)
      .having(sql`COUNT(*) > 5`)
      .orderBy(desc(count()));

    const suspiciousActivities = {
      unusualReferralChains: unusualReferralChains.rows.map((u: any) => ({
        type: "unusual_referrals",
        userId: u.userId,
        email: u.email,
        details: `${u.referralCount} direct referrals`,
        severity: "medium",
      })),
      highDepositVolume: highDepositVolume.map(u => ({
        type: "high_deposits",
        userId: u.userId,
        email: u.email || "Unknown",
        details: `${u.depositCount} deposits totaling ${u.totalAmount} USDT in 1 hour`,
        severity: "high",
      })),
      miningAbuse: miningAbuse.map(u => ({
        type: "mining_abuse",
        userId: u.userId,
        email: u.email || "Unknown",
        details: `${u.sessionsWithAds} mining sessions with ad boosts in 24 hours`,
        severity: "low",
      })),
      rapidAccountCreation: rapidAccountCreation.map(r => ({
        type: "rapid_accounts",
        details: `${r.accountCount} accounts created in the same hour`,
        severity: "high",
        timestamp: r.createdHour,
      })),
    };

    // Combine all suspicious activities
    const allSuspicious = [
      ...suspiciousActivities.unusualReferralChains,
      ...suspiciousActivities.highDepositVolume,
      ...suspiciousActivities.miningAbuse,
    ];

    res.json({
      success: true,
      suspiciousActivities: allSuspicious,
      summary: {
        totalSuspiciousUsers: new Set(allSuspicious.map(a => a.userId).filter(id => id)).size,
        byType: {
          unusualReferrals: suspiciousActivities.unusualReferralChains.length,
          highDeposits: suspiciousActivities.highDepositVolume.length,
          miningAbuse: suspiciousActivities.miningAbuse.length,
          rapidAccounts: suspiciousActivities.rapidAccountCreation.length,
        },
      },
    });
  } catch (error) {
    console.error("Suspicious activity check error:", error);
    res.status(500).json({ error: "Failed to check suspicious activities" });
  }
};