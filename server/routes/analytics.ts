import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { db } from "../db";
import { users, deposits, stakes, stakingTiers, xnrtWallets, withdrawals } from "@shared/schema";
import { sql, eq, gte, desc } from "drizzle-orm";

const router = Router();

// Get comprehensive analytics data
router.get(
  "/analytics",
  authenticateToken,
  requirePermission(PERMISSIONS.VIEW_ANALYTICS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const dateThreshold = new Date();
      dateThreshold.setDate(dateThreshold.getDate() - days);

      // Platform statistics
      const [platformStats] = await db.select({
        totalUsers: sql<number>`count(*)`,
        activeUsers: sql<number>`count(case when ${users.isActive} = true then 1 end)`,
        kycApproved: sql<number>`count(case when ${users.kycStatus} = 'approved' then 1 end)`,
      }).from(users);

      const [depositStats] = await db.select({
        totalDeposits: sql<number>`coalesce(sum(${deposits.xnrtAmount}), 0)`,
        totalWithdrawals: sql<number>`coalesce(sum(${withdrawals.amount}), 0)`,
      }).from(deposits)
      .leftJoin(withdrawals, sql`1 = 1`);

      const [stakeStats] = await db.select({
        totalStakes: sql<number>`count(*)`,
      }).from(stakes);

      // Staking data by tier
      const stakingData = await db.select({
        tierId: stakes.tierId,
        tierName: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        totalStaked: sql<number>`coalesce(sum(${stakes.amount}), 0)`,
        activeStakes: sql<number>`count(*)`,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .groupBy(stakes.tierId, stakingTiers.name, stakingTiers.roiPercent)
      .orderBy(desc(sql`sum(${stakes.amount})`));

      // User activity by role
      const userActivityData = await db.select({
        role: users.role,
        count: sql<number>`count(*)`,
        activeCount: sql<number>`count(case when ${users.isActive} = true then 1 end)`,
        kycApproved: sql<number>`count(case when ${users.kycStatus} = 'approved' then 1 end)`,
      })
      .from(users)
      .groupBy(users.role);

      // Time series data (simplified for demo)
      const timeSeriesData = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const [dayStats] = await db.select({
          totalUsers: sql<number>`count(*)`,
          totalDeposits: sql<number>`coalesce(sum(${deposits.xnrtAmount}), 0)`,
          totalStakes: sql<number>`count(${stakes.id})`,
        })
        .from(users)
        .leftJoin(deposits, sql`${deposits.createdAt} <= ${date.toISOString()}`)
        .leftJoin(stakes, sql`${stakes.createdAt} <= ${date.toISOString()}`)
        .where(sql`${users.createdAt} <= ${date.toISOString()}`);

        timeSeriesData.push({
          date: date.toISOString().split('T')[0],
          totalUsers: dayStats?.totalUsers || 0,
          totalDeposits: dayStats?.totalDeposits || 0,
          totalStakes: dayStats?.totalStakes || 0,
          activeStakes: dayStats?.totalStakes || 0,
        });
      }

      const response = {
        platformStats: {
          totalUsers: platformStats?.totalUsers || 0,
          totalDeposits: depositStats?.totalDeposits || 0,
          totalStakes: stakeStats?.totalStakes || 0,
          totalWithdrawals: depositStats?.totalWithdrawals || 0,
          activeUsers: platformStats?.activeUsers || 0,
          kycApproved: platformStats?.kycApproved || 0,
        },
        stakingData: stakingData.map(item => ({
          tierName: item.tierName || 'Unknown',
          totalStaked: Number(item.totalStaked),
          activeStakes: Number(item.activeStakes),
          roiPercent: parseFloat(item.roiPercent as string) || 0,
        })),
        userActivityData: userActivityData.map(item => ({
          role: item.role || 'user',
          count: Number(item.count),
          activeCount: Number(item.activeCount),
          kycApproved: Number(item.kycApproved),
        })),
        timeSeriesData,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// Get staking tier performance
router.get(
  "/staking-performance",
  authenticateToken,
  requirePermission(PERMISSIONS.VIEW_STAKING_ANALYTICS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const performance = await db.select({
        tierId: stakes.tierId,
        tierName: stakingTiers.name,
        roiPercent: stakingTiers.roiPercent,
        durationDays: stakingTiers.durationDays,
        totalStaked: sql<number>`sum(${stakes.amount})`,
        activeStakes: sql<number>`count(*)`,
        avgStakeAmount: sql<number>`avg(${stakes.amount})`,
        totalRewards: sql<number>`sum(${stakes.amount} * ${stakingTiers.roiPercent} / 100)`,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .groupBy(stakes.tierId, stakingTiers.name, stakingTiers.roiPercent, stakingTiers.durationDays)
      .orderBy(desc(sql`sum(${stakes.amount})`));

      res.json(performance);
    } catch (error) {
      console.error("Error fetching staking performance:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// Get user growth metrics
router.get(
  "/user-growth",
  authenticateToken,
  requirePermission(PERMISSIONS.VIEW_ANALYTICS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      
      const growth = await db.select({
        date: sql<string>`date(${users.createdAt})`,
        newUsers: sql<number>`count(*)`,
        totalUsers: sql<number>`count(*) over (order by date(${users.createdAt}))`,
      })
      .from(users)
      .where(gte(users.createdAt, sql`current_date - interval '${days} days'`))
      .groupBy(sql`date(${users.createdAt})`)
      .orderBy(sql`date(${users.createdAt})`);

      res.json(growth);
    } catch (error) {
      console.error("Error fetching user growth:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

export default router;