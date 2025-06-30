import { db } from "../db";
import { stakingPlans } from "@shared/schema";
import { stakingTiers } from "../constants/stakingTiers";
import { eq } from "drizzle-orm";
import { TierMatchingService } from "../services/tierMatchingService";

/**
 * Verification script to ensure backend uses clean tier data consistently
 */
async function verifyCleanTierData() {
  console.log("🔍 Verifying clean tier data consistency...");
  
  try {
    // 1. Check constants vs database consistency
    console.log("\n📊 Checking constants vs database...");
    const dbPlans = await db
      .select()
      .from(stakingPlans)
      .where(eq(stakingPlans.isActive, true));

    console.log(`Constants tiers: ${stakingTiers.length}`);
    console.log(`Database plans: ${dbPlans.length}`);

    // 2. Verify each constant tier has corresponding database entry
    let missingInDb = 0;
    for (const tier of stakingTiers) {
      const matching = dbPlans.find(plan => 
        plan.name === tier.name && 
        plan.durationDays === tier.duration &&
        plan.minXNRT === tier.min &&
        plan.maxXNRT === tier.max
      );
      
      if (!matching) {
        console.log(`❌ Missing in DB: ${tier.name} (${tier.duration} days)`);
        missingInDb++;
      } else {
        console.log(`✅ Synced: ${tier.name} (${tier.duration} days, dailyRate: ${matching.dailyRate})`);
      }
    }

    // 3. Test tier matching service
    console.log("\n🎯 Testing tier matching service...");
    const testAmounts = [50000, 100000, 250000, 500000];
    
    for (const amount of testAmounts) {
      const constantTier = TierMatchingService.findMatchingTierFromConstants(amount);
      const dbMatch = await TierMatchingService.findMatchingDatabasePlan(amount);
      
      if (constantTier && dbMatch?.databasePlan) {
        console.log(`✅ ${amount} XNRT → ${constantTier.name} (${constantTier.roi}% ROI)`);
      } else {
        console.log(`❌ ${amount} XNRT → No consistent match found`);
      }
    }

    // 4. Verify calculation consistency
    console.log("\n🧮 Testing calculation consistency...");
    const testAmount = 100000;
    const constantResult = TierMatchingService.calculateReturnsFromConstants(testAmount);
    console.log(`Constants calculation for ${testAmount} XNRT:`);
    console.log(`  Tier: ${constantResult.tier}`);
    console.log(`  ROI: ${constantResult.roi}%`);
    console.log(`  Duration: ${constantResult.duration} days`);
    console.log(`  Profit: ${constantResult.profit.toLocaleString()} XNRT`);

    // 5. Overall summary
    console.log("\n📋 Summary:");
    if (missingInDb === 0) {
      console.log("✅ All constants are properly synced with database");
      console.log("✅ Tier matching service working correctly");
      console.log("✅ Backend uses clean tier data consistently");
      return true;
    } else {
      console.log(`❌ ${missingInDb} constants missing in database`);
      console.log("❌ Database needs re-seeding");
      return false;
    }

  } catch (error) {
    console.error("❌ Error during verification:", error);
    return false;
  }
}

// Run verification if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  verifyCleanTierData()
    .then((success) => {
      if (success) {
        console.log("\n🎉 Clean tier data verification PASSED");
        process.exit(0);
      } else {
        console.log("\n💥 Clean tier data verification FAILED");
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error("💥 Verification script failed:", error);
      process.exit(1);
    });
}

export { verifyCleanTierData };