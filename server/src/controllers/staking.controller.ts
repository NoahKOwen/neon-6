import { db } from "@/lib/db";
import { stakingPlans, stakingPositions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Request, Response } from "express";
import dayjs from "dayjs";

// GET /api/staking/plans
export const getStakingPlans = async (req: Request, res: Response) => {
  const plans = await db
    .select()
    .from(stakingPlans)
    .where(eq(stakingPlans.isActive, true));
  return res.json(plans);
};

// GET /api/staking/positions
export const getStakingPositions = async (req: Request, res: Response) => {
  const userId = req.user.id;
  const positions = await db
    .select()
    .from(stakingPositions)
    .where(eq(stakingPositions.userId, userId));
  return res.json(positions);
};

// POST /api/staking/positions
export const createStakingPosition = async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { planId, amount } = req.body;

  const plan = await db.query.stakingPlans.findFirst({
    where: eq(stakingPlans.id, planId),
  });
  if (!plan) return res.status(404).json({ error: "Plan not found" });

  const amountNum = parseFloat(amount);
  if (
    amountNum < parseFloat(plan.minAmount) ||
    amountNum > parseFloat(plan.maxAmount)
  ) {
    return res.status(400).json({ error: "Amount out of allowed range" });
  }

  const multiplier = amountNum / 10000;
  const dailyReward = parseFloat(plan.dailyEarningInXnrt) * multiplier;
  const totalReward = parseFloat(plan.totalReturn) * multiplier;
  const endDate = dayjs().add(plan.planDays, "day").toDate();

  await db.insert(stakingPositions).values({
    userId,
    planId: plan.id,
    planName: plan.tierName,
    amount: amountNum,
    dailyReward,
    totalReward,
    endDate,
    status: "active",
  });

  return res.status(201).json({ success: true });
};
