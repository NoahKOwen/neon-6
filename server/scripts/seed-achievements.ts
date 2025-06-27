import { db } from "../db";
import { achievements } from "../../shared/schema";

const defaultAchievements = [
  // Staking Milestones
  {
    name: "First Step",
    description: "Complete your first stake",
    icon: "🚀",
    category: "staking",
    requirementType: "stakes_count",
    requirementValue: 1,
    rewardXnrt: 100,
    badgeColor: "bronze",
  },
  {
    name: "Steady Staker",
    description: "Complete 5 stakes",
    icon: "📈",
    category: "staking",
    requirementType: "stakes_count",
    requirementValue: 5,
    rewardXnrt: 500,
    badgeColor: "silver",
  },
  {
    name: "Staking Master",
    description: "Complete 25 stakes",
    icon: "🏆",
    category: "staking",
    requirementType: "stakes_count",
    requirementValue: 25,
    rewardXnrt: 2500,
    badgeColor: "gold",
  },
  {
    name: "Whale Staker",
    description: "Stake 1,000,000 XNRT total",
    icon: "🐋",
    category: "staking",
    requirementType: "total_staked",
    requirementValue: 1000000,
    rewardXnrt: 10000,
    badgeColor: "platinum",
  },
  {
    name: "Diamond Hands",
    description: "Stake 10,000,000 XNRT total",
    icon: "💎",
    category: "staking",
    requirementType: "total_staked",
    requirementValue: 10000000,
    rewardXnrt: 50000,
    badgeColor: "diamond",
  },

  // Duration Achievements
  {
    name: "Patient Investor",
    description: "Maintain a stake for 30 days",
    icon: "⏳",
    category: "duration",
    requirementType: "longest_stake_days",
    requirementValue: 30,
    rewardXnrt: 1000,
    badgeColor: "bronze",
  },
  {
    name: "Long-term Vision",
    description: "Maintain a stake for 90 days",
    icon: "🔮",
    category: "duration",
    requirementType: "longest_stake_days",
    requirementValue: 90,
    rewardXnrt: 3000,
    badgeColor: "silver",
  },
  {
    name: "Legendary Patience",
    description: "Maintain a stake for 180 days",
    icon: "🏛️",
    category: "duration",
    requirementType: "longest_stake_days",
    requirementValue: 180,
    rewardXnrt: 10000,
    badgeColor: "gold",
  },
  {
    name: "Time Master",
    description: "Maintain a stake for 365 days",
    icon: "⚡",
    category: "duration",
    requirementType: "longest_stake_days",
    requirementValue: 365,
    rewardXnrt: 25000,
    badgeColor: "mythic",
  },

  // ROI Achievements
  {
    name: "First Profits",
    description: "Earn 1,000 XNRT in ROI",
    icon: "💰",
    category: "rewards",
    requirementType: "roi_earned",
    requirementValue: 1000,
    rewardXnrt: 200,
    badgeColor: "bronze",
  },
  {
    name: "Profit Machine",
    description: "Earn 10,000 XNRT in ROI",
    icon: "🤑",
    category: "rewards",
    requirementType: "roi_earned",
    requirementValue: 10000,
    rewardXnrt: 1000,
    badgeColor: "silver",
  },
  {
    name: "ROI King",
    description: "Earn 100,000 XNRT in ROI",
    icon: "👑",
    category: "rewards",
    requirementType: "roi_earned",
    requirementValue: 100000,
    rewardXnrt: 5000,
    badgeColor: "gold",
  },

  // Activity Achievements
  {
    name: "Daily User",
    description: "Be active for 7 days",
    icon: "📅",
    category: "activity",
    requirementType: "days_active",
    requirementValue: 7,
    rewardXnrt: 300,
    badgeColor: "bronze",
  },
  {
    name: "Dedicated Member",
    description: "Be active for 30 days",
    icon: "🎯",
    category: "activity",
    requirementType: "days_active",
    requirementValue: 30,
    rewardXnrt: 1500,
    badgeColor: "silver",
  },
  {
    name: "Platform Veteran",
    description: "Be active for 100 days",
    icon: "🛡️",
    category: "activity",
    requirementType: "days_active",
    requirementValue: 100,
    rewardXnrt: 5000,
    badgeColor: "gold",
  },

  // Special Tier Achievements
  {
    name: "Elite Explorer",
    description: "Complete an Elite tier stake",
    icon: "🌟",
    category: "tiers",
    requirementType: "tier_reached",
    requirementValue: 1, // Elite tier ID would be mapped
    rewardXnrt: 200,
    badgeColor: "bronze",
  },
  {
    name: "Master Strategist",
    description: "Complete a Master tier stake",
    icon: "🎖️",
    category: "tiers",
    requirementType: "tier_reached",
    requirementValue: 2, // Master tier ID would be mapped
    rewardXnrt: 500,
    badgeColor: "silver",
  },
  {
    name: "Legendary Investor",
    description: "Complete a Legend tier stake",
    icon: "🗡️",
    category: "tiers",
    requirementType: "tier_reached",
    requirementValue: 3, // Legend tier ID would be mapped
    rewardXnrt: 1000,
    badgeColor: "gold",
  },
  {
    name: "Mythic Champion",
    description: "Complete a Mythic tier stake",
    icon: "🌌",
    category: "tiers",
    requirementType: "tier_reached",
    requirementValue: 11, // Mythic tier ID would be mapped
    rewardXnrt: 15000,
    badgeColor: "mythic",
  },
];

export async function seedAchievements() {
  try {
    console.log("Seeding achievements...");

    // Check if achievements already exist
    const existingAchievements = await db.select().from(achievements);
    
    if (existingAchievements.length > 0) {
      console.log("Achievements already seeded. Skipping...");
      return;
    }

    // Insert achievements
    await db.insert(achievements).values(defaultAchievements);
    
    console.log(`Successfully seeded ${defaultAchievements.length} achievements`);
  } catch (error) {
    console.error("Error seeding achievements:", error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedAchievements()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}