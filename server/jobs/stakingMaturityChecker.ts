import { db } from "../db";
import { stakes, stakingTiers, users, xnrtWallets } from "../../shared/schema";
import { eq, and, lte, sql } from "drizzle-orm";

export async function stakingMaturityChecker() {
  console.log("Running staking maturity checker...");
  
  try {
    // Get all mature stakes (endDate <= now) that are not yet processed
    const matureStakes = await db
      .select({
        stakeId: stakes.id,
        userId: stakes.userId,
        amount: stakes.amount,
        startDate: stakes.startDate,
        endDate: stakes.endDate,
        tierId: stakes.tierId,
        roiPercent: stakingTiers.roiPercent,
        tierName: stakingTiers.name,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(
        and(
          lte(stakes.endDate, new Date()),
          // Only process active stakes
          eq(stakes.status, 'active')
        )
      );

    console.log(`Found ${matureStakes.length} mature stakes to process`);

    if (matureStakes.length === 0) {
      console.log("No mature stakes found");
      return;
    }

    let processedCount = 0;
    
    for (const stake of matureStakes) {
      try {
        // Calculate ROI based on stake amount and tier ROI percentage
        const roiAmount = Math.floor(
          (stake.amount * parseFloat(stake.roiPercent.toString())) / 100
        );
        
        const totalPayout = stake.amount + roiAmount;

        console.log(`Processing stake ${stake.stakeId}: ${stake.amount} XNRT + ${roiAmount} ROI = ${totalPayout} total`);

        // Start transaction to ensure atomicity
        await db.transaction(async (tx) => {
          // 1. Check if user has an XNRT wallet, create if not exists
          let wallet = await tx
            .select()
            .from(xnrtWallets)
            .where(eq(xnrtWallets.userId, stake.userId))
            .limit(1);

          if (wallet.length === 0) {
            // Create wallet if it doesn't exist
            await tx.insert(xnrtWallets).values({
              userId: stake.userId,
              balance: 0,
            });
          }

          // 2. Credit the total payout (principal + ROI) to user's XNRT wallet
          await tx
            .update(xnrtWallets)
            .set({
              balance: sql`${xnrtWallets.balance} + ${totalPayout}`,
            })
            .where(eq(xnrtWallets.userId, stake.userId));

          // 3. Mark stake as completed
          await tx
            .update(stakes)
            .set({
              status: 'completed',
            })
            .where(eq(stakes.id, stake.stakeId));

          console.log(`✓ Processed stake ${stake.stakeId} for user ${stake.userId}: +${totalPayout} XNRT`);
        });

        processedCount++;
      } catch (error) {
        console.error(`Error processing stake ${stake.stakeId}:`, error);
      }
    }

    console.log(`Staking maturity checker completed: ${processedCount}/${matureStakes.length} stakes processed`);
    
  } catch (error) {
    console.error("Error in staking maturity checker:", error);
  }
}

// Export for cron scheduler
export default stakingMaturityChecker;