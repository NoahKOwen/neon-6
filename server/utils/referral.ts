import { db } from "../db";
import { users, xnrtWallets, referralRewards } from "@shared/schema";
import { eq } from "drizzle-orm";

export const distributeReferralRewards = async (
  userId: number,
  amountUSDT: number,
) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  const percentages = [0.06, 0.03, 0.01]; // 6%, 3%, 1% for levels 1, 2, 3

  let currentRef = user?.referredBy;

  for (let level = 0; level < 3; level++) {
    if (!currentRef) {
      // Credit company wallet if no referrer at this level
      await creditCompanyWallet(
        Math.floor(amountUSDT * 100 * percentages[level]),
      );
      continue;
    }

    const reward = Math.floor(amountUSDT * 100 * percentages[level]);

    // Find or create referrer's wallet
    const refWallet = await db.query.xnrtWallets.findFirst({
      where: eq(xnrtWallets.userId, currentRef),
    });

    if (refWallet) {
      await db
        .update(xnrtWallets)
        .set({ balance: (refWallet.balance || 0) + reward })
        .where(eq(xnrtWallets.userId, currentRef));
    } else {
      await db.insert(xnrtWallets).values({
        userId: currentRef,
        balance: reward,
      });
    }

    // Record the referral reward
    await db.insert(referralRewards).values({
      refereeId: userId,
      referrerId: currentRef,
      level: level + 1,
      rewardAmount: reward,
    });

    // Move to next level referrer
    const refUser = await db.query.users.findFirst({
      where: eq(users.id, currentRef),
    });
    currentRef = refUser?.referredBy;
  }
};

const creditCompanyWallet = async (amount: number) => {
  const companyUserId = 999; // Company fallback wallet ID
  const wallet = await db.query.xnrtWallets.findFirst({
    where: eq(xnrtWallets.userId, companyUserId),
  });

  if (wallet) {
    await db
      .update(xnrtWallets)
      .set({ balance: (wallet.balance || 0) + amount })
      .where(eq(xnrtWallets.userId, companyUserId));
  } else {
    await db.insert(xnrtWallets).values({
      userId: companyUserId,
      balance: amount,
    });
  }
};
