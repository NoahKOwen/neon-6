import { db } from "../server/db";
import { onboardingSteps, badges } from "@shared/schema";

async function seedOnboardingSteps() {
  try {
    console.log("🌱 Seeding onboarding steps...");

    const steps = [
      // Profile Setup Category
      {
        stepKey: "welcome_tour",
        title: "Welcome to XNRT Platform",
        description: "Take a quick tour of the platform and learn about its features",
        category: "profile",
        orderIndex: 1,
        requiredAction: "navigate_to",
        targetSelector: ".welcome-guide",
        rewardType: "xp",
        rewardAmount: 10,
      },
      {
        stepKey: "complete_profile",
        title: "Complete Your Profile",
        description: "Add your username and basic information to get started",
        category: "profile",
        orderIndex: 2,
        requiredAction: "fill_form",
        targetSelector: ".profile-form",
        rewardType: "xp",
        rewardAmount: 25,
      },
      {
        stepKey: "verify_email",
        title: "Verify Your Email",
        description: "Confirm your email address to secure your account",
        category: "profile",
        orderIndex: 3,
        requiredAction: "click_button",
        targetSelector: ".verify-email-btn",
        rewardType: "xp",
        rewardAmount: 15,
      },

      // Wallet Setup Category
      {
        stepKey: "explore_wallet",
        title: "Explore Your Wallet",
        description: "Learn about XNRT tokens and how to manage your wallet",
        category: "wallet",
        orderIndex: 4,
        requiredAction: "navigate_to",
        targetSelector: ".wallet-section",
        rewardType: "xp",
        rewardAmount: 20,
      },
      {
        stepKey: "first_deposit",
        title: "Make Your First Deposit",
        description: "Deposit USDT to receive XNRT tokens (1 USDT = 100 XNRT)",
        category: "wallet",
        orderIndex: 5,
        requiredAction: "fill_form",
        targetSelector: ".deposit-form",
        rewardType: "xnrt",
        rewardAmount: 50,
      },
      {
        stepKey: "check_balance",
        title: "Check Your Balance",
        description: "View your XNRT token balance and transaction history",
        category: "wallet",
        orderIndex: 6,
        requiredAction: "click_button",
        targetSelector: ".balance-card",
        rewardType: "xp",
        rewardAmount: 15,
      },

      // Staking Category
      {
        stepKey: "learn_staking",
        title: "Learn About Staking",
        description: "Understand how staking works and different tier options",
        category: "staking",
        orderIndex: 7,
        requiredAction: "navigate_to",
        targetSelector: ".staking-info",
        rewardType: "xp",
        rewardAmount: 30,
      },
      {
        stepKey: "view_tiers",
        title: "Explore Staking Tiers",
        description: "Browse available staking tiers and their ROI percentages",
        category: "staking",
        orderIndex: 8,
        requiredAction: "click_button",
        targetSelector: ".staking-tiers",
        rewardType: "xp",
        rewardAmount: 20,
      },
      {
        stepKey: "first_stake",
        title: "Create Your First Stake",
        description: "Start earning passive income by staking your XNRT tokens",
        category: "staking",
        orderIndex: 9,
        requiredAction: "fill_form",
        targetSelector: ".staking-form",
        rewardType: "xnrt",
        rewardAmount: 100,
      },

      // Rewards & Features Category
      {
        stepKey: "daily_checkin",
        title: "Daily Check-in",
        description: "Perform your first daily check-in to earn loyalty XP",
        category: "rewards",
        orderIndex: 10,
        requiredAction: "click_button",
        targetSelector: ".checkin-btn",
        rewardType: "xp",
        rewardAmount: 25,
      },
      {
        stepKey: "explore_tasks",
        title: "Explore Task System",
        description: "Learn about available tasks and how to earn rewards",
        category: "rewards",
        orderIndex: 11,
        requiredAction: "navigate_to",
        targetSelector: ".tasks-section",
        rewardType: "xp",
        rewardAmount: 20,
      },
      {
        stepKey: "referral_system",
        title: "Understand Referrals",
        description: "Learn how to invite friends and earn referral rewards",
        category: "rewards",
        orderIndex: 12,
        requiredAction: "navigate_to",
        targetSelector: ".referral-dashboard",
        rewardType: "xp",
        rewardAmount: 30,
      },
      {
        stepKey: "loyalty_system",
        title: "Check Loyalty Progress",
        description: "View your loyalty level and XP progress",
        category: "rewards",
        orderIndex: 13,
        requiredAction: "navigate_to",
        targetSelector: ".loyalty-card",
        rewardType: "xp",
        rewardAmount: 25,
      },
      {
        stepKey: "complete_onboarding",
        title: "Onboarding Complete!",
        description: "Congratulations! You've completed the XNRT platform onboarding",
        category: "rewards",
        orderIndex: 14,
        requiredAction: "click_button",
        targetSelector: ".completion-badge",
        rewardType: "xnrt",
        rewardAmount: 200,
      },
    ];

    // Insert onboarding steps
    await db.insert(onboardingSteps).values(steps);
    console.log(`✅ Successfully seeded ${steps.length} onboarding steps`);

    // Seed achievement badges
    console.log("🏆 Seeding achievement badges...");
    
    const badgesToSeed = [
      {
        badgeKey: "welcome_newcomer",
        name: "Welcome Newcomer",
        description: "Completed the welcome tour",
        iconUrl: "/badges/welcome.svg",
        category: "onboarding",
        rarity: "common",
        conditions: { completedSteps: 1 },
        rewardXp: 10,
        rewardXnrt: 0,
      },
      {
        badgeKey: "profile_master",
        name: "Profile Master",
        description: "Completed profile setup",
        iconUrl: "/badges/profile.svg",
        category: "onboarding",
        rarity: "common",
        conditions: { completedSteps: 3 },
        rewardXp: 25,
        rewardXnrt: 0,
      },
      {
        badgeKey: "wallet_explorer",
        name: "Wallet Explorer",
        description: "Learned about wallet features",
        iconUrl: "/badges/wallet.svg",
        category: "onboarding",
        rarity: "common",
        conditions: { completedSteps: 6 },
        rewardXp: 50,
        rewardXnrt: 25,
      },
      {
        badgeKey: "staking_pioneer",
        name: "Staking Pioneer",
        description: "Created your first stake",
        iconUrl: "/badges/staking.svg",
        category: "onboarding",
        rarity: "rare",
        conditions: { completedSteps: 9 },
        rewardXp: 100,
        rewardXnrt: 50,
      },
      {
        badgeKey: "onboarding_champion",
        name: "Onboarding Champion",
        description: "Completed the entire onboarding process",
        iconUrl: "/badges/champion.svg",
        category: "onboarding",
        rarity: "epic",
        conditions: { completedSteps: 14 },
        rewardXp: 200,
        rewardXnrt: 100,
      },
    ];

    await db.insert(badges).values(badgesToSeed);
    console.log(`✅ Successfully seeded ${badgesToSeed.length} achievement badges`);

    console.log("🎉 Onboarding system seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding onboarding system:", error);
    throw error;
  }
}

// Run the seeding function
seedOnboardingSteps()
  .then(() => {
    console.log("✨ Seeding completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Seeding failed:", error);
    process.exit(1);
  });

export default seedOnboardingSteps;