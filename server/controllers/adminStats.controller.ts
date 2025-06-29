import { Request, Response } from "express";
import { db } from "../db";
import { users, stakingPlans, stakingPositions, deposits } from "@shared/schema";
import { count, eq, sum, desc, sql } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

export const getAdminStats = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const [totalUsersRes] = await db.select({ count: count() }).from(users);
    const totalUsers = Number(totalUsersRes?.count || 0);

    const [totalAdminsRes] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "admin"));
    const totalAdmins = Number(totalAdminsRes?.count || 0);

    const [verifiedUsersRes] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.kycStatus, "approved"));
    const verifiedUsers = Number(verifiedUsersRes?.count || 0);

    const [totalStakedRes] = await db
      .select({ total: sum(stakes.amount) })
      .from(stakes);
    const totalStaked = Number(totalStakedRes?.total || 0);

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

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [recentUsersRes] = await db
      .select({ count: count() })
      .from(users)
      .where(sql`${users.createdAt} >= ${thirtyDaysAgo}`);
    const recentUsers = Number(recentUsersRes?.count || 0);

    const [activeUsersRes] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isActive, "true"));
    const activeUsers = Number(activeUsersRes?.count || 0);

    // 💰 Deposit Stats
    const [depositStats] = await db
      .select({
        totalCount: count(),
        totalAmount: sum(deposits.amountUSDT),
      })
      .from(deposits);

    const [pendingRes] = await db
      .select({ count: count() })
      .from(deposits)
      .where(eq(deposits.status, "pending"));

    const [approvedRes] = await db
      .select({ count: count() })
      .from(deposits)
      .where(eq(deposits.status, "approved"));

    const roleDistribution = await db
      .select({
        role: users.role,
        count: count(),
      })
      .from(users)
      .groupBy(users.role);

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

    const formattedTierStats = tierStats.map((tier) => ({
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
        totalCount: Number(depositStats?.totalCount || 0),
        totalAmount: Number(depositStats?.totalAmount || 0),
        pendingCount: Number(pendingRes?.count || 0),
        approvedCount: Number(approvedRes?.count || 0),
      },
      summary: {
        totalUsers,
        activePercentage:
          totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0,
        verifiedPercentage:
          totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0,
        adminPercentage:
          totalUsers > 0 ? Math.round((totalAdmins / totalUsers) * 100) : 0,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ error: "Failed to load admin statistics" });
  }
};
