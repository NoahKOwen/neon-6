import { Router, Response } from "express";
import { db } from "../db";
import {
  users,
  deposits,
  referralRewards,
  miningSessions,
} from "@shared/schema";
import { eq, sum, count, sql } from "drizzle-orm";

const router = Router();

// GET /api/leaderboard - Get top performers across categories
router.get("/", async (req, res: Response) => {
  try {
    // Top 10 Investors (by total deposits)
    const topInvestors = await db
      .select({
        userId: deposits.userId,
        userEmail: users.email,
        totalDeposits: sum(deposits.amountUSDT),
        depositCount: count(deposits.id),
      })
      .from(deposits)
      .innerJoin(users, eq(deposits.userId, users.id))
      .where(eq(deposits.status, "completed"))
      .groupBy(deposits.userId, users.email)
      .orderBy(sql`${sum(deposits.amountUSDT)} DESC`)
      .limit(10);

    // Top 10 Referrers (by total referral rewards)
    const topReferrers = await db
      .select({
        userId: referralRewards.referrerId,
        userEmail: users.email,
        totalRewards: sum(referralRewards.rewardAmount),
        referralCount: count(referralRewards.id),
      })
      .from(referralRewards)
      .innerJoin(users, eq(referralRewards.referrerId, users.id))
      .groupBy(referralRewards.referrerId, users.email)
      .orderBy(sql`${sum(referralRewards.rewardAmount)} DESC`)
      .limit(10);

    // Top 10 Miners (by total mining rewards)
    const topMiners = await db
      .select({
        userId: miningSessions.userId,
        userEmail: users.email,
        totalMiningRewards: sum(miningSessions.totalReward),
        miningSessionsCount: count(miningSessions.id),
      })
      .from(miningSessions)
      .innerJoin(users, eq(miningSessions.userId, users.id))
      .where(eq(miningSessions.status, "claimed"))
      .groupBy(miningSessions.userId, users.email)
      .orderBy(sql`${sum(miningSessions.totalReward)} DESC`)
      .limit(10);

    // Overall platform statistics
    const totalUsers = await db.select({ count: count() }).from(users);
    const totalDeposits = await db
      .select({
        total: sum(deposits.amountUSDT),
      })
      .from(deposits)
      .where(eq(deposits.status, "completed"));

    const totalMiningRewards = await db
      .select({
        total: sum(miningSessions.totalReward),
      })
      .from(miningSessions)
      .where(eq(miningSessions.status, "claimed"));

    res.json({
      leaderboards: {
        topInvestors: topInvestors.map((investor) => ({
          userId: investor.userId,
          email: investor.userEmail,
          totalDeposits: Number(investor.totalDeposits) || 0,
          depositCount: Number(investor.depositCount) || 0,
        })),
        topReferrers: topReferrers.map((referrer) => ({
          userId: referrer.userId,
          email: referrer.userEmail,
          totalRewards: Number(referrer.totalRewards) || 0,
          referralCount: Number(referrer.referralCount) || 0,
        })),
        topMiners: topMiners.map((miner) => ({
          userId: miner.userId,
          email: miner.userEmail,
          totalMiningRewards: Number(miner.totalMiningRewards) || 0,
          miningSessionsCount: Number(miner.miningSessionsCount) || 0,
        })),
      },
      platformStats: {
        totalUsers: Number(totalUsers[0]?.count) || 0,
        totalDepositsUSDT: Number(totalDeposits[0]?.total) || 0,
        totalMiningRewards: Number(totalMiningRewards[0]?.total) || 0,
      },
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard data" });
  }
});

// GET /api/leaderboard/category/:type - Get specific leaderboard
router.get("/category/:type", async (req, res: Response) => {
  try {
    const { type } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;

    switch (type) {
      case "investors":
        const investors = await db
          .select({
            userId: deposits.userId,
            userEmail: users.email,
            totalDeposits: sum(deposits.amountUSDT),
            depositCount: count(deposits.id),
          })
          .from(deposits)
          .innerJoin(users, eq(deposits.userId, users.id))
          .where(eq(deposits.status, "completed"))
          .groupBy(deposits.userId, users.email)
          .orderBy(sql`${sum(deposits.amountUSDT)} DESC`)
          .limit(limit);

        return res.json({
          category: "investors",
          data: investors.map((inv) => ({
            userId: inv.userId,
            email: inv.userEmail,
            totalDeposits: Number(inv.totalDeposits) || 0,
            depositCount: Number(inv.depositCount) || 0,
          })),
        });

      case "referrers":
        const referrers = await db
          .select({
            userId: referralRewards.referrerId,
            userEmail: users.email,
            totalRewards: sum(referralRewards.rewardAmount),
            referralCount: count(referralRewards.id),
          })
          .from(referralRewards)
          .innerJoin(users, eq(referralRewards.referrerId, users.id))
          .groupBy(referralRewards.referrerId, users.email)
          .orderBy(sql`${sum(referralRewards.rewardAmount)} DESC`)
          .limit(limit);

        return res.json({
          category: "referrers",
          data: referrers.map((ref) => ({
            userId: ref.userId,
            email: ref.userEmail,
            totalRewards: Number(ref.totalRewards) || 0,
            referralCount: Number(ref.referralCount) || 0,
          })),
        });

      case "miners":
        const miners = await db
          .select({
            userId: miningSessions.userId,
            userEmail: users.email,
            totalMiningRewards: sum(miningSessions.totalReward),
            miningSessionsCount: count(miningSessions.id),
          })
          .from(miningSessions)
          .innerJoin(users, eq(miningSessions.userId, users.id))
          .where(eq(miningSessions.status, "claimed"))
          .groupBy(miningSessions.userId, users.email)
          .orderBy(sql`${sum(miningSessions.totalReward)} DESC`)
          .limit(limit);

        return res.json({
          category: "miners",
          data: miners.map((miner) => ({
            userId: miner.userId,
            email: miner.userEmail,
            totalMiningRewards: Number(miner.totalMiningRewards) || 0,
            miningSessionsCount: Number(miner.miningSessionsCount) || 0,
          })),
        });

      default:
        return res
          .status(400)
          .json({
            error:
              "Invalid leaderboard category. Use: investors, referrers, or miners",
          });
    }
  } catch (error) {
    console.error("Category leaderboard error:", error);
    res.status(500).json({ error: "Failed to fetch category leaderboard" });
  }
});

export default router;
