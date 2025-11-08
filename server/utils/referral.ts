
import { db } from "../db";
import { users, xnrtWallets, referralRewards, deposits, referralConfig } from "@shared/schema";
import { eq, and, isNull } from "drizzle-orm";

export interface ReferralRewardResult {
  success: boolean;
  totalDistributed: number;
  companyCatch: number;
  levelRewards: {
    level1: { userId: number | null; amount: number };
    level2: { userId: number | null; amount: number };
    level3: { userId: number | null; amount: number };
  };
}

export const processReferralRewards = async (
  depositId: number
): Promise<ReferralRewardResult> => {
  // Get deposit details
  const deposit = await db.query.deposits.findFirst({
    where: eq(deposits.id, depositId),
    with: { user: true }
  });

  if (!deposit || !deposit.isFirstDeposit) {
    return {
      success: false,
      totalDistributed: 0,
      companyCatch: 0,
      levelRewards: {
        level1: { userId: null, amount: 0 },
        level2: { userId: null, amount: 0 },
        level3: { userId: null, amount: 0 }
      }
    };
  }

  // Get referral configuration
  const config = await db.query.referralConfig.findFirst();
  if (!config) {
    throw new Error("Referral configuration not found");
  }

  const bonusAmount = Math.floor((deposit.amountUSDT * Number(config.bonusPercent)) / 100);
  const level1Amount = Math.floor((bonusAmount * Number(config.level1Percent)) / Number(config.bonusPercent));
  const level2Amount = Math.floor((bonusAmount * Number(config.level2Percent)) / Number(config.bonusPercent));
  const level3Amount = Math.floor((bonusAmount * Number(config.level3Percent)) / Number(config.bonusPercent));

  // Convert to XNRT
  const level1Xnrt = level1Amount * config.conversionRate;
  const level2Xnrt = level2Amount * config.conversionRate;
  const level3Xnrt = level3Amount * config.conversionRate;

  let companyCatch = 0;
  const levelRewards = {
    level1: { userId: null as number | null, amount: 0 },
    level2: { userId: null as number | null, amount: 0 },
    level3: { userId: null as number | null, amount: 0 }
  };

  // Find referral chain
  let currentUserId = deposit.user.referredBy;
  const levels = [
    { amount: level1Xnrt, level: 1 },
    { amount: level2Xnrt, level: 2 },
    { amount: level3Xnrt, level: 3 }
  ];

  for (let i = 0; i < levels.length; i++) {
    const { amount, level } = levels[i];
    
    if (!currentUserId) {
      // No referrer at this level - goes to company
      companyCatch += amount;
      await creditCompanyWallet(amount);
    } else {
      // Credit referrer
      await creditUserWallet(currentUserId, amount);
      
      // Record the reward
      await db.insert(referralRewards).values({
        refereeId: deposit.userId,
        referrerId: currentUserId,
        depositId: depositId,
        level: level,
        rewardAmount: levels[i - 1]?.amount || level1Amount, // Original USDT amount
        rewardInXnrt: amount,
      });

      // Update level rewards result
      if (level === 1) levelRewards.level1 = { userId: currentUserId, amount };
      if (level === 2) levelRewards.level2 = { userId: currentUserId, amount };
      if (level === 3) levelRewards.level3 = { userId: currentUserId, amount };

      // Move to next level referrer
      const referrer = await db.query.users.findFirst({
        where: eq(users.id, currentUserId)
      });
      currentUserId = referrer?.referredBy || null;
    }
  }

  return {
    success: true,
    totalDistributed: level1Xnrt + level2Xnrt + level3Xnrt - companyCatch,
    companyCatch,
    levelRewards
  };
};

const creditUserWallet = async (userId: number, amount: number) => {
  const wallet = await db.query.xnrtWallets.findFirst({
    where: eq(xnrtWallets.userId, userId)
  });

  if (wallet) {
    await db
      .update(xnrtWallets)
      .set({ balance: (wallet.balance || 0) + amount })
      .where(eq(xnrtWallets.userId, userId));
  } else {
    await db.insert(xnrtWallets).values({
      userId: userId,
      balance: amount,
    });
  }
};

const creditCompanyWallet = async (amount: number) => {
  const companyUserId = 999; // Company fallback wallet ID
  await creditUserWallet(companyUserId, amount);
};

export const getUserReferralRewards = async (userId: number) => {
  const rewards = await db.query.referralRewards.findMany({
    where: eq(referralRewards.referrerId, userId),
    with: {
      referee: { columns: { email: true, username: true } },
      deposit: { columns: { amountUSDT: true, createdAt: true } }
    },
    orderBy: (referralRewards, { desc }) => [desc(referralRewards.createdAt)]
  });

  const summary = rewards.reduce((acc, reward) => {
    acc.totalRewards += reward.rewardInXnrt || 0;
    acc.totalReferrals = new Set([...acc.referralIds, reward.refereeId]).size;
    acc.levelCounts[`level${reward.level}`] = (acc.levelCounts[`level${reward.level}`] || 0) + 1;
    acc.referralIds.add(reward.refereeId);
    return acc;
  }, {
    totalRewards: 0,
    totalReferrals: 0,
    levelCounts: { level1: 0, level2: 0, level3: 0 },
    referralIds: new Set<number>()
  });

  return {
    summary: {
      totalRewards: summary.totalRewards,
      totalReferrals: summary.totalReferrals,
      levelCounts: summary.levelCounts
    },
    rewards: rewards.map(reward => ({
      id: reward.id,
      level: reward.level,
      amount: reward.rewardInXnrt,
      refereeEmail: reward.referee?.email || 'Unknown',
      refereeUsername: reward.referee?.username || 'Unknown',
      depositAmount: reward.deposit?.amountUSDT || 0,
      createdAt: reward.createdAt
    }))
  };
};

// Legacy function for backward compatibility
export const distributeReferralRewards = async (
  userId: number,
  amountUSDT: number,
) => {
  // This function is kept for backward compatibility
  // The new system uses processReferralRewards instead
  console.warn("distributeReferralRewards is deprecated, use processReferralRewards instead");
  
  const percentages = [0.06, 0.03, 0.01]; // 6%, 3%, 1% for levels 1, 2, 3
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  let currentRef = user?.referredBy;

  for (let level = 0; level < 3; level++) {
    if (!currentRef) {
      await creditCompanyWallet(
        Math.floor(amountUSDT * 100 * percentages[level]),
      );
      continue;
    }

    const reward = Math.floor(amountUSDT * 100 * percentages[level]);
    await creditUserWallet(currentRef, reward);

    // Move to next level referrer
    const refUser = await db.query.users.findFirst({
      where: eq(users.id, currentRef),
    });
    currentRef = refUser?.referredBy;
  }
};
