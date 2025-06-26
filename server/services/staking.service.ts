
import { db } from "../db";
import { eq, sql } from "drizzle-orm";
import { stakes, stakingTiers, xnrtWallets } from "../../shared/schema";

export const createStake = async (
  userId: number,
  tierId: number,
  amount: number,
) => {
  const tier = await db
    .select()
    .from(stakingTiers)
    .where(eq(stakingTiers.id, tierId))
    .limit(1);

  if (tier.length === 0) {
    throw new Error("Invalid staking tier");
  }

  const selectedTier = tier[0];
  
  // Validate amount is within tier limits
  if (amount < selectedTier.minAmount || amount > selectedTier.maxAmount) {
    throw new Error(`Amount must be between ${selectedTier.minAmount.toLocaleString()} and ${selectedTier.maxAmount.toLocaleString()} XNRT`);
  }

  const startDate = new Date();
  const endDate = new Date(
    startDate.getTime() + selectedTier.durationDays * 24 * 60 * 60 * 1000,
  );

  const [result] = await db
    .insert(stakes)
    .values({
      userId,
      tierId,
      amount,
      startDate,
      endDate,
      status: "active",
    })
    .returning();

  return result;
};

export const getUserStakes = async (userId: number) => {
  const userStakes = await db
    .select({
      id: stakes.id,
      amount: stakes.amount,
      startDate: stakes.startDate,
      endDate: stakes.endDate,
      status: stakes.status,
      claimStatus: stakes.claimStatus,
      tierId: stakes.tierId,
      tierName: stakingTiers.name,
      roiPercent: stakingTiers.roiPercent,
      durationDays: stakingTiers.durationDays,
    })
    .from(stakes)
    .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
    .where(eq(stakes.userId, userId))
    .orderBy(stakes.startDate);

  // Update status based on current date
  const now = new Date();
  const updatedStakes = userStakes.map(stake => {
    const endDate = new Date(stake.endDate);
    let currentStatus = stake.status;
    
    if (now >= endDate && stake.status === "active") {
      currentStatus = "matured";
    }
    
    return {
      ...stake,
      status: currentStatus,
      claimStatus: currentStatus === "matured" && stake.claimStatus !== "claimed" ? "available" : stake.claimStatus
    };
  });

  return updatedStakes;
};

export const claimStakeReward = async (stakeId: number, userId: number) => {
  const stakeData = await db
    .select({
      id: stakes.id,
      userId: stakes.userId,
      amount: stakes.amount,
      endDate: stakes.endDate,
      status: stakes.status,
      claimStatus: stakes.claimStatus,
      roiPercent: stakingTiers.roiPercent,
    })
    .from(stakes)
    .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
    .where(eq(stakes.id, stakeId))
    .limit(1);

  if (stakeData.length === 0) throw new Error("Stake not found");

  const stake = stakeData[0];
  if (stake.userId !== userId) throw new Error("Unauthorized");
  
  const now = new Date();
  const endDate = new Date(stake.endDate);
  
  if (now < endDate) throw new Error("Stake not matured yet");
  if (stake.claimStatus === "claimed") throw new Error("Already claimed");

  // Calculate ROI based on the tier's ROI percentage
  const roiAmount = Math.floor((stake.amount * Number(stake.roiPercent)) / 100);
  const totalPayout = stake.amount + roiAmount;

  await db.transaction(async (tx) => {
    await tx
      .update(stakes)
      .set({ 
        claimStatus: "claimed",
        status: "completed"
      })
      .where(eq(stakes.id, stakeId));

    const wallet = await tx
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId))
      .limit(1);

    if (wallet.length) {
      await tx
        .update(xnrtWallets)
        .set({ balance: wallet[0].balance! + totalPayout })
        .where(eq(xnrtWallets.userId, userId));
    } else {
      await tx.insert(xnrtWallets).values({ userId, balance: totalPayout });
    }
  });

  return {
    principal: stake.amount,
    roi: roiAmount,
    totalPayout,
  };
};
