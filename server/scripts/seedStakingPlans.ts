
import { db } from "../db";
import { stakingPlans } from "@shared/schema";

export const seedStakingPlans = async () => {
  console.log("🌱 Seeding staking plans...");

  const plans = [
    {
      tier: "Bronze",
      name: "30-Day Starter",
      durationDays: 30,
      dailyRate: 8, // 0.08% daily
      minXNRT: 1000,
      maxXNRT: 25000,
    },
    {
      tier: "Silver",
      name: "60-Day Growth",
      durationDays: 60,
      dailyRate: 12, // 0.12% daily
      minXNRT: 5000,
      maxXNRT: 50000,
    },
    {
      tier: "Gold",
      name: "90-Day Premium",
      durationDays: 90,
      dailyRate: 15, // 0.15% daily
      minXNRT: 10000,
      maxXNRT: 100000,
    },
    {
      tier: "Platinum",
      name: "180-Day Elite",
      durationDays: 180,
      dailyRate: 20, // 0.20% daily
      minXNRT: 25000,
      maxXNRT: 250000,
    },
    {
      tier: "Diamond",
      name: "365-Day Legendary",
      durationDays: 365,
      dailyRate: 25, // 0.25% daily
      minXNRT: 50000,
      maxXNRT: 500000,
    },
  ];

  try {
    await db.insert(stakingPlans).values(plans);
    console.log("✅ Staking plans seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding staking plans:", error);
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedStakingPlans().then(() => process.exit(0));
}
