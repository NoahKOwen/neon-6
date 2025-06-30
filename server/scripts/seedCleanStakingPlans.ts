import { db } from "../db";
import { stakingPlans } from "@shared/schema";
import { stakingTiers } from "../constants/stakingTiers";
import { eq } from "drizzle-orm";

export const seedCleanStakingPlans = async () => {
  console.log("🌱 Seeding clean staking plans from constants...");

  try {
    // First, deactivate all existing plans
    await db.update(stakingPlans)
      .set({ isActive: false })
      .where(eq(stakingPlans.isActive, true));

    console.log("✅ Deactivated existing plans");

    // Convert stakingTiers constants to database format
    // Calculate dailyRate as integer per 10K XNRT (multiply by 10 for precision)
    const cleanPlans = stakingTiers.map((tier, index) => ({
      tier: `Tier ${index + 1}`,
      name: tier.name,
      durationDays: tier.duration,
      dailyRate: Math.round((tier.roi / tier.duration) * 10), // Convert ROI to daily rate per 10K as integer
      minXNRT: tier.min,
      maxXNRT: tier.max,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // Insert clean tier data
    for (const plan of cleanPlans) {
      await db.insert(stakingPlans).values(plan);
      console.log(`✅ Created ${plan.name} tier (${plan.durationDays} days, ${plan.dailyRate} daily rate)`);
    }

    console.log("🎉 Clean staking plans seeded successfully!");
    console.log(`📊 Total plans: ${cleanPlans.length}`);
    
    return cleanPlans;
  } catch (error) {
    console.error("❌ Error seeding clean staking plans:", error);
    throw error;
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCleanStakingPlans()
    .then(() => {
      console.log("✅ Clean staking plans seeding completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Clean staking plans seeding failed:", error);
      process.exit(1);
    });
}