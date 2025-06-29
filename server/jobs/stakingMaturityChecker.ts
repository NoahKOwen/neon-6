import { db } from "../db";
import { stakingPositions, stakingPlans, xnrtWallets } from "../../shared/schema";
import { eq, and, lte } from "drizzle-orm";

const stakingMaturityChecker = async () => {
  console.log("🔍 Checking for matured stakes...");

  try {
    const now = new Date();

    // Find all active stakes that have reached maturity
    const maturedStakes = await db
      .select({
        id: stakes.id,
        userId: stakes.userId,
        amount: stakes.amount,
        tierId: stakes.tierId,
        endDate: stakes.endDate,
        roiPercent: stakingTiers.roiPercent,
      })
      .from(stakes)
      .innerJoin(stakingTiers, eq(stakes.tierId, stakingTiers.id))
      .where(
        and(
          eq(stakes.status, "active"),
          lte(stakes.endDate, now)
        )
      );

    console.log(`📊 Found ${maturedStakes.length} matured stakes`);

    if (maturedStakes.length === 0) {
      console.log("✅ No matured stakes to process");
      return;
    }

    // Process each matured stake
    for (const stake of maturedStakes) {
      try {
        console.log(`💰 Processing stake ${stake.id}: ${stake.amount} XNRT matured`);

        await db.transaction(async (tx) => {
          // Update stake status to matured and set claim status to available
          await tx
            .update(stakes)
            .set({ 
              status: "matured",
              claimStatus: "available"
            })
            .where(eq(stakes.id, stake.id));

          console.log(`✅ Updated stake ${stake.id} status to matured`);
        });

      } catch (stakeError) {
        console.error(`❌ Error processing stake ${stake.id}:`, stakeError);
      }
    }

    console.log("🎉 Stake maturity check completed successfully");

  } catch (error) {
    console.error("❌ Error in staking maturity checker:", error);
  }
};

export default stakingMaturityChecker;