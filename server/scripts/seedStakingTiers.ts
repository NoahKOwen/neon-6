
import { db } from "../db";
import { stakingTiers } from "../../shared/schema";

const tierData = [
  {
    name: "Elite",
    minAmount: 10000,
    maxAmount: 300000,
    durationDays: 7,
    roiPercent: 6.35375
  },
  {
    name: "Master",
    minAmount: 50000,
    maxAmount: 400000,
    durationDays: 15,
    roiPercent: 16.525
  },
  {
    name: "Legend",
    minAmount: 20000,
    maxAmount: 500000,
    durationDays: 21,
    roiPercent: 25.70875
  },
  {
    name: "Silver",
    minAmount: 2000,
    maxAmount: 1000000,
    durationDays: 30,
    roiPercent: 40.225
  },
  {
    name: "Gold",
    minAmount: 5000,
    maxAmount: 1000000,
    durationDays: 45,
    roiPercent: 65.40625
  },
  {
    name: "Platinum",
    minAmount: 10000,
    maxAmount: 2500000,
    durationDays: 90,
    roiPercent: 154.2813
  },
  {
    name: "Diamond",
    minAmount: 30000,
    maxAmount: 2500000,
    durationDays: 120,
    roiPercent: 217.975
  },
  {
    name: "Emerald",
    minAmount: 10000,
    maxAmount: 2500000,
    durationDays: 150,
    roiPercent: 280.1875
  },
  {
    name: "Ruby",
    minAmount: 10000,
    maxAmount: 2500000,
    durationDays: 180,
    roiPercent: 354.25
  },
  {
    name: "Sapphire",
    minAmount: 10000,
    maxAmount: 2500000,
    durationDays: 270,
    roiPercent: 585.325
  },
  {
    name: "Mythic",
    minAmount: 2000,
    maxAmount: 5000000,
    durationDays: 365,
    roiPercent: 899.8438
  }
];

export async function seedStakingTiers() {
  try {
    console.log("🌱 Seeding staking tiers...");
    
    // Clear existing tiers
    await db.delete(stakingTiers);
    
    // Insert new tiers
    for (const tier of tierData) {
      await db.insert(stakingTiers).values(tier);

      console.log(`✅ Created tier: ${tier.name}`);
    }
    
    console.log("🎉 Staking tiers seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding staking tiers:", error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedStakingTiers()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
