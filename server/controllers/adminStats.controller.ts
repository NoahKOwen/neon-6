import { Request, Response } from "express";
import { db } from "../db";
import { users, stakes, stakingTiers, deposits } from "@shared/schema";
import { count, eq, sum, desc, sql } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

export const getAdminStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Get total users count
    const totalUsersResult = await db.select({ count: count() }).from(users);
    const totalUsers = totalUsersResult[0]?.count || 0;

    // Get total admins count
    const totalAdminsResult = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "admin"));
    const totalAdmins = totalAdminsResult[0]?.count || 0;

    // Get verified users count (KYC approved)
    const verifiedUsersResult = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.kycStatus, "approved"));
    const verifiedUsers = verifiedUsersResult[0]?.count || 0;

    // Get total staked amount
    const totalStakedResult = await db
      .select({ total: sum(stakes.amount) })
      .from(stakes);
    const totalStaked = Number(totalStakedResult[0]?.total || 0);

    // Get staking tier statistics with ROI
    const tierStats = await db
      .select({
        name: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays,
        minAmount: stakingTiers.minAmount,
        maxAmount: stakingTiers.maxAmount,
      })
      .from(stakingTiers)
      .orderBy(desc(stakingTiers.roiPercent));

    // Get user growth stats (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsersResult = await db
      .select({ count: count() })
      .from(users)
      .where(sql`${users.createdAt} >= ${thirtyDaysAgo}`);
    const recentUsers = recentUsersResult[0]?.count || 0;

    // Get active users count
    const activeUsersResult = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isActive, "true"));
    const activeUsers = activeUsersResult[0]?.count || 0;

    // Get deposit statistics
    const totalDepositsResult = await db
      .select({ 
        count: count(),
        totalAmount: sum(deposits.amountUSDT)
      })
      .from(deposits);
    const totalDepositsCount = totalDepositsResult[0]?.count || 0;
    const totalDepositAmount = Number(totalDepositsResult[0]?.totalAmount || 0);

    // Get pending deposits count
    const pendingDepositsResult = await db
      .select({ count: count() })
      .from(deposits)
      .where(eq(deposits.status, "pending"));
    const pendingDeposits = pendingDepositsResult[0]?.count || 0;

    // Get approved deposits count
    const approvedDepositsResult = await db
      .select({ count: count() })
      .from(deposits)
      .where(eq(deposits.status, "approved"));
    const approvedDeposits = approvedDepositsResult[0]?.count || 0;

    // Get role distribution
    const roleDistribution = await db
      .select({
        role: users.role,
        count: count(),
      })
      .from(users)
      .groupBy(users.role);

    // Get recent user signups (last 10)
    const recentSignups = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
        kycStatus: users.kycStatus,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(10);

    // Format tier stats for chart display
    const formattedTierStats = tierStats.map(tier => ({
      name: tier.name,
      roiPercent: Number(tier.roiPercent),
      duration: tier.durationDays,
      minAmount: tier.minAmount,
      maxAmount: tier.maxAmount,
    }));

    res.json({
      totalUsers,
      totalAdmins,
      verifiedUsers,
      activeUsers,
      totalStaked,
      recentUsers,
      tierStats: formattedTierStats,
      roleDistribution,
      recentSignups,
      deposits: {
        totalCount: totalDepositsCount,
        totalAmount: totalDepositAmount,
        pendingCount: pendingDeposits,
        approvedCount: approvedDeposits,
      },
      summary: {
        totalUsers,
        activePercentage: totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0,
        verifiedPercentage: totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0,
        adminPercentage: totalUsers > 0 ? Math.round((totalAdmins / totalUsers) * 100) : 0,
      }
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ error: "Failed to load admin statistics" });
  }
};