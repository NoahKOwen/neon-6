import { db } from "../server/db";
import { stakingPlans } from "../shared/schema";
import { eq } from "drizzle-orm";

// Current staking plans based on the tier system
const updatedPlans = [
  {
    name: "Elite",
    tier: "Tier 12",
    durationDays: 7,
    dailyRate: 9, // 9 XNRT per 10K per day
    minXNRT: 100000,
    maxXNRT: 300000,
  },
  {
    name: "Master",
    tier: "Tier 11",
    durationDays: 15,
    dailyRate: 11, // 11 XNRT per 10K per day
    minXNRT: 50000,
    maxXNRT: 400000,
  },
  {
    name: "Legend",
    tier: "Tier 10",
    durationDays: 21,
    dailyRate: 12, // 12 XNRT per 10K per day
    minXNRT: 20000,
    maxXNRT: 500000,
  },
  {
    name: "Silver",
    tier: "Tier 9",
    durationDays: 30,
    dailyRate: 13, // 13 XNRT per 10K per day
    minXNRT: 2000,
    maxXNRT: 1000000,
  },
  {
    name: "Gold",
    tier: "Tier 8",
    durationDays: 45,
    dailyRate: 15, // 15 XNRT per 10K per day
    minXNRT: 5000,
    maxXNRT: 1000000,
  },
  {
    name: "Platinum",
    tier: "Tier 6",
    durationDays: 90,
    dailyRate: 17, // 17 XNRT per 10K per day
    minXNRT: 10000,
    maxXNRT: 250000,
  },
  {
    name: "Diamond",
    tier: "Tier 5",
    durationDays: 120,
    dailyRate: 18, // 18 XNRT per 10K per day
    minXNRT: 30000,
    maxXNRT: 250000,
  },
  {
    name: "Emerald",
    tier: "Tier 4",
    durationDays: 150,
    dailyRate: 19, // 19 XNRT per 10K per day
    minXNRT: 10000,
    maxXNRT: 250000,
  },
  {
    name: "Ruby",
    tier: "Tier 3",
    durationDays: 180,
    dailyRate: 20, // 20 XNRT per 10K per day
    minXNRT: 10000,
    maxXNRT: 250000,
  },
  {
    name: "Sapphire",
    tier: "Tier 2",
    durationDays: 270,
    dailyRate: 22, // 22 XNRT per 10K per day
    minXNRT: 10000,
    maxXNRT: 250000,
  },
  {
    name: "Mythic",
    tier: "Tier 1",
    durationDays: 365,
    dailyRate: 25, // 25 XNRT per 10K per day
    minXNRT: 20000,
    maxXNRT: 500000,
  },
];

async function updateStakingPlans() {
  console.log("Updating staking plans...");

  try {
    for (const plan of updatedPlans) {
      // Update existing plan by name
      const result = await db
        .update(stakingPlans)
        .set({
          tier: plan.tier,
          durationDays: plan.durationDays,
          dailyRate: plan.dailyRate,
          minXNRT: plan.minXNRT,
          maxXNRT: plan.maxXNRT,
          updatedAt: new Date(),
        })
        .where(eq(stakingPlans.name, plan.name));

      console.log(`Updated ${plan.name} plan`);
    }

    console.log("All staking plans updated successfully!");
    
    // Verify updates
    const allPlans = await db.select().from(stakingPlans);
    console.log("\nCurrent staking plans:");
    allPlans.forEach(plan => {
      console.log(`${plan.name} (${plan.tier}): ${plan.durationDays} days, ${plan.dailyRate} XNRT/10K/day, Range: ${plan.minXNRT}-${plan.maxXNRT} XNRT`);
    });

  } catch (error) {
    console.error("Error updating staking plans:", error);
  } finally {
    process.exit(0);
  }
}

updateStakingPlans();