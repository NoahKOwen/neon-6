import { db } from "../server/db";
import { stakingPlans } from "../shared/schema";
import { eq } from "drizzle-orm";

// Clean tier definitions based on user specifications
const cleanTierData = [
  { id: 1, name: "Elite",     usdtMin: 1000,  usdtMax: 3000,   xnrtMin: 100000,  xnrtMax: 300000,   days: 7,   dailyPer10K: 110 },
  { id: 2, name: "Master",    usdtMin: 500,   usdtMax: 4000,   xnrtMin: 50000,   xnrtMax: 400000,   days: 15,  dailyPer10K: 120 },
  { id: 3, name: "Legend",    usdtMin: 200,   usdtMax: 5000,   xnrtMin: 20000,   xnrtMax: 500000,   days: 21,  dailyPer10K: 130 },
  { id: 4, name: "Silver",    usdtMin: 20,    usdtMax: 10000,  xnrtMin: 2000,    xnrtMax: 1000000,  days: 30,  dailyPer10K: 140 },
  { id: 5, name: "Gold",      usdtMin: 50,    usdtMax: 10000,  xnrtMin: 5000,    xnrtMax: 1000000,  days: 45,  dailyPer10K: 150 },
  { id: 6, name: "Platinum",  usdtMin: 100,   usdtMax: 25000,  xnrtMin: 10000,   xnrtMax: 2500000,  days: 90,  dailyPer10K: 170 },
  { id: 7, name: "Diamond",   usdtMin: 30,    usdtMax: 25000,  xnrtMin: 3000,    xnrtMax: 2500000,  days: 120, dailyPer10K: 180 },
  { id: 8, name: "Emerald",   usdtMin: 100,   usdtMax: 25000,  xnrtMin: 10000,   xnrtMax: 2500000,  days: 150, dailyPer10K: 190 },
  { id: 9, name: "Ruby",      usdtMin: 100,   usdtMax: 25000,  xnrtMin: 10000,   xnrtMax: 2500000,  days: 180, dailyPer10K: 200 },
  { id: 10, name: "Sapphire", usdtMin: 100,   usdtMax: 25000,  xnrtMin: 10000,   xnrtMax: 2500000,  days: 270, dailyPer10K: 220 },
  { id: 11, name: "Mythic",   usdtMin: 20,    usdtMax: 50000,  xnrtMin: 2000,    xnrtMax: 5000000,  days: 365, dailyPer10K: 250 },
];

async function updateStakingTiersClean() {
  try {
    console.log("🚀 Starting clean staking tiers update...");

    // First, deactivate all existing plans
    await db.update(stakingPlans)
      .set({ isActive: false })
      .where(eq(stakingPlans.isActive, true));

    console.log("✅ Deactivated existing plans");

    // Insert new clean tier data
    for (const tier of cleanTierData) {
      const tierName = `Tier ${tier.id}`;
      
      await db.insert(stakingPlans).values({
        tier: tierName,
        name: tier.name,
        durationDays: tier.days,
        dailyRate: tier.dailyPer10K, // Store as dailyPer10K for accurate calculation
        minXNRT: tier.xnrtMin,
        maxXNRT: tier.xnrtMax,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      console.log(`✅ Created ${tier.name} tier (${tier.days} days, ${tier.dailyPer10K} daily per 10K)`);
    }

    console.log("🎉 Clean staking tiers update completed successfully!");
    console.log(`📊 Total tiers: ${cleanTierData.length}`);
    
  } catch (error) {
    console.error("❌ Error updating staking tiers:", error);
    throw error;
  }
}

// Run the update if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  updateStakingTiersClean()
    .then(() => {
      console.log("✨ Update completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Update failed:", error);
      process.exit(1);
    });
}

export { updateStakingTiersClean };