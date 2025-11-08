import { Request, Response } from "express";
import { db } from "../db";
import { 
  users, 
  stakingPlans, 
  stakingPositions, 
  deposits,
  xnrtWallets,
  referralRewards,
  miningSessions 
} from "@shared/schema";
import { count, eq, sum, desc, sql, and, gte } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/auth";

export const getAdminStats = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    // Basic user stats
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

    // Total staked amount from stakingPositions
    const [totalStakedRes] = await db
      .select({ total: sum(stakingPositions.amount) })
      .from(stakingPositions)
      .where(eq(stakingPositions.status, "active"));
    const totalStaked = Number(totalStakedRes?.total || 0);

    // Staking tier stats from stakingPlans
    const tierStats = await db
      .select({
        name: stakingPlans.name,
        tier: stakingPlans.tier,
        dailyRate: stakingPlans.dailyRate,
        durationDays: stakingPlans.durationDays,
        minAmount: stakingPlans.minXNRT,
        maxAmount: stakingPlans.maxXNRT,
      })
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true))
      .orderBy(desc(stakingPlans.durationDays));

    // Time-based calculations
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const [recentUsersRes] = await db
      .select({ count: count() })
      .from(users)
      .where(gte(users.createdAt, thirtyDaysAgo));
    const recentUsers = Number(recentUsersRes?.count || 0);

    const [activeUsersRes] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isActive, "true"));
    const activeUsers = Number(activeUsersRes?.count || 0);

    // 📊 Daily Active Users - users who performed any action in last 24h
    const [dailyActiveUsersRes] = await db
      .select({ count: sql<number>`COUNT(DISTINCT user_id)` })
      .from(deposits)
      .where(gte(deposits.createdAt, oneDayAgo));
    const dailyActiveUsers = Number(dailyActiveUsersRes?.count || 0);

    // 💰 Deposit Stats
    const [depositStats] = await db
      .select({
        totalCount: count(),
        totalAmount: sum(deposits.amount),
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

    // 💸 Monthly Reward Payouts - sum of all rewards distributed in last 30 days
    const [stakingRewardsRes] = await db
      .select({ total: sum(stakingPositions.actualReward) })
      .from(stakingPositions)
      .where(
        and(
          eq(stakingPositions.status, "completed"),
          gte(stakingPositions.updatedAt, thirtyDaysAgo)
        )
      );
    
    const [referralRewardsRes] = await db
      .select({ 
        total: sql<number>`SUM(${referralRewards.level1Reward} + ${referralRewards.level2Reward} + ${referralRewards.level3Reward})`
      })
      .from(referralRewards)
      .where(gte(referralRewards.createdAt, thirtyDaysAgo));
    
    const monthlyRewardPayouts = Number(stakingRewardsRes?.total || 0) + Number(referralRewardsRes?.total || 0);

    // 🌳 Referral Tree Depth - maximum referral chain depth
    const referralTreeDepthQuery = await db.execute(sql`
      WITH RECURSIVE referral_chain AS (
        SELECT id, referred_by, 1 as depth
        FROM users
        WHERE referred_by IS NOT NULL
        
        UNION ALL
        
        SELECT u.id, u.referred_by, rc.depth + 1
        FROM users u
        INNER JOIN referral_chain rc ON u.referred_by = rc.id
        WHERE u.referred_by IS NOT NULL AND rc.depth < 10
      )
      SELECT MAX(depth) as max_depth FROM referral_chain
    `);
    const referralTreeDepth = Number(referralTreeDepthQuery.rows[0]?.max_depth || 0);

    // Calculate total deposits amount
    const [totalDepositsRes] = await db
      .select({ total: sum(deposits.amount) })
      .from(deposits)
      .where(eq(deposits.status, "approved"));
    const totalDeposits = Number(totalDepositsRes?.total || 0);

    const formattedTierStats = tierStats.map((tier) => ({
      name: tier.name,
      tier: tier.tier,
      roiPercent: (tier.dailyRate * tier.durationDays) / 100, // Convert daily rate to total ROI
      duration: tier.durationDays,
      minAmount: tier.minAmount,
      maxAmount: tier.maxAmount,
    }));

    res.json({
      success: true,
      data: {
        // Basic stats
        totalUsers,
        totalAdmins,
        verifiedUsers,
        activeUsers,
        totalStaked,
        totalDeposits,
        recentUsers,
        
        // New enhanced metrics
        dailyActiveUsers,
        monthlyRewardPayouts,
        referralTreeDepth,
        
        // Detailed breakdowns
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
      }
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ error: "Failed to load admin statistics" });
  }
};
