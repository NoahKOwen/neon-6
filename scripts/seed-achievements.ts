import { db } from '../server/db';
import { achievements, userAchievements } from '../shared/schema';

const sampleAchievements = [
  // Staking Achievements
  {
    name: "First Steps",
    description: "Make your first stake of any amount to get started on your XNRT journey",
    icon: "🌱",
    category: "staking",
    requirementType: "stake_count",
    requirementValue: 1,
    rewardXnrt: 100,
    badgeColor: "bronze",
    isActive: true
  },
  {
    name: "Serious Investor",
    description: "Stake a total of 50,000 XNRT tokens across all your investments",
    icon: "💰",
    category: "staking",
    requirementType: "total_staked",
    requirementValue: 50000,
    rewardXnrt: 500,
    badgeColor: "silver",
    isActive: true
  },
  {
    name: "Whale Status",
    description: "Achieve a total staked amount of 500,000 XNRT tokens",
    icon: "🐋",
    category: "staking",
    requirementType: "total_staked",
    requirementValue: 500000,
    rewardXnrt: 2500,
    badgeColor: "gold",
    isActive: true
  },
  {
    name: "Diamond Hands",
    description: "Hold a stake for the full 365-day Mythic tier duration",
    icon: "💎",
    category: "staking",
    requirementType: "longest_stake",
    requirementValue: 365,
    rewardXnrt: 5000,
    badgeColor: "diamond",
    isActive: true
  },
  
  // Referral Achievements
  {
    name: "Friend Magnet",
    description: "Successfully refer 5 friends who each make their first stake",
    icon: "🤝",
    category: "referral",
    requirementType: "referral_count",
    requirementValue: 5,
    rewardXnrt: 250,
    badgeColor: "green",
    isActive: true
  },
  {
    name: "Network Builder",
    description: "Build a network of 25 active referrals",
    icon: "🌐",
    category: "referral",
    requirementType: "referral_count",
    requirementValue: 25,
    rewardXnrt: 1000,
    badgeColor: "blue",
    isActive: true
  },
  {
    name: "Influence Master",
    description: "Achieve 100 successful referrals who remain active",
    icon: "👑",
    category: "referral",
    requirementType: "referral_count",
    requirementValue: 100,
    rewardXnrt: 5000,
    badgeColor: "purple",
    isActive: true
  },

  // Mining Achievements
  {
    name: "Mining Novice",
    description: "Complete your first mining session successfully",
    icon: "⛏️",
    category: "mining",
    requirementType: "mining_sessions",
    requirementValue: 1,
    rewardXnrt: 50,
    badgeColor: "bronze",
    isActive: true
  },
  {
    name: "Daily Grinder",
    description: "Complete 30 mining sessions in total",
    icon: "💪",
    category: "mining",
    requirementType: "mining_sessions",
    requirementValue: 30,
    rewardXnrt: 300,
    badgeColor: "silver",
    isActive: true
  },
  {
    name: "Mining Machine",
    description: "Achieve 100 completed mining sessions",
    icon: "🔥",
    category: "mining",
    requirementType: "mining_sessions",
    requirementValue: 100,
    rewardXnrt: 1500,
    badgeColor: "gold",
    isActive: true
  },

  // Loyalty Achievements
  {
    name: "Loyal Member",
    description: "Maintain an account for 30 consecutive days with regular activity",
    icon: "🏆",
    category: "loyalty",
    requirementType: "days_active",
    requirementValue: 30,
    rewardXnrt: 200,
    badgeColor: "blue",
    isActive: true
  },
  {
    name: "Platform Veteran",
    description: "Stay active on the platform for 180 days",
    icon: "⭐",
    category: "loyalty",
    requirementType: "days_active",
    requirementValue: 180,
    rewardXnrt: 1000,
    badgeColor: "platinum",
    isActive: true
  },
  {
    name: "XNRT Legend",
    description: "Achieve legendary status with 365 days of platform activity",
    icon: "🌟",
    category: "loyalty",
    requirementType: "days_active",
    requirementValue: 365,
    rewardXnrt: 3000,
    badgeColor: "mythic",
    isActive: true
  },

  // Special Achievements
  {
    name: "Early Adopter",
    description: "Join the platform within the first 1000 users",
    icon: "🚀",
    category: "special",
    requirementType: "user_rank",
    requirementValue: 1000,
    rewardXnrt: 500,
    badgeColor: "gold",
    isActive: true
  },
  {
    name: "Perfect Score",
    description: "Complete KYC verification with perfect documentation",
    icon: "✅",
    category: "special",
    requirementType: "kyc_verified",
    requirementValue: 1,
    rewardXnrt: 150,
    badgeColor: "green",
    isActive: true
  },
  {
    name: "Community Hero",
    description: "Help 10 new users by answering their questions in the community",
    icon: "🦸",
    category: "special",
    requirementType: "community_help",
    requirementValue: 10,
    rewardXnrt: 400,
    badgeColor: "red",
    isActive: true
  }
];

async function seedAchievements() {
  try {
    console.log("🌱 Starting to seed achievements...");

    // Clear existing user achievements first (due to foreign key constraint)
    await db.delete(userAchievements);
    console.log("✅ Cleared existing user achievements");

    // Clear existing achievements
    await db.delete(achievements);
    console.log("✅ Cleared existing achievements");

    // Insert new achievements
    for (const achievement of sampleAchievements) {
      await db.insert(achievements).values(achievement);
      console.log(`✅ Created achievement: ${achievement.name}`);
    }

    console.log(`🎉 Successfully seeded ${sampleAchievements.length} achievements!`);
    
    // Create some sample user achievements with different progress levels
    const sampleUserAchievements = [
      // User ID 1 (if exists) - some completed, some in progress
      { userId: 1, achievementId: 1, currentProgress: 1, isUnlocked: true, isCompleted: true, isClaimed: false },
      { userId: 1, achievementId: 2, currentProgress: 25000, isUnlocked: true, isCompleted: false, isClaimed: false },
      { userId: 1, achievementId: 8, currentProgress: 1, isUnlocked: true, isCompleted: true, isClaimed: true },
      { userId: 1, achievementId: 11, currentProgress: 15, isUnlocked: false, isCompleted: false, isClaimed: false },
    ];

    for (const userAchievement of sampleUserAchievements) {
      try {
        await db.insert(userAchievements).values(userAchievement);
        console.log(`✅ Created user achievement for user ${userAchievement.userId}`);
      } catch (error) {
        console.log(`ℹ️ Skipping user achievement (user may not exist): ${error}`);
      }
    }

  } catch (error) {
    console.error("❌ Error seeding achievements:", error);
    throw error;
  }
}

// Run the seeding function
seedAchievements()
  .then(() => {
    console.log("✨ Achievement seeding completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Achievement seeding failed:", error);
    process.exit(1);
  });