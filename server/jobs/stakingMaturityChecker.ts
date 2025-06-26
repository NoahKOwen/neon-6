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
        // Only mark stake as matured, don't credit ROI yet
        await db
          .update(stakes)
          .set({
            status: 'matured',
            claimStatus: 'pending',
          })
          .where(eq(stakes.id, stake.stakeId));

        console.log(`✓ Stake ${stake.stakeId} marked as matured and ready for claim`);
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