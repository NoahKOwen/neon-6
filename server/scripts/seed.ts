import { db } from "../db";
import {
  users,
  xnrtWallets,
  stakingTiers,
  stakes,
  deposits,
  referralRewards,
} from "@shared/schema";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  try {
    // 1. Ensure company user exists
    console.log("Creating company user...");
    try {
      await db.insert(users).values({
        id: 999,
        email: "company@xnrt.app",
        password: await bcrypt.hash("dummy-password", 12),
        role: "admin",
        createdAt: new Date(),
      });

      await db.insert(xnrtWallets).values({
        userId: 999,
        balance: 0,
      });
      console.log("✅ Company user created");
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("✅ Company user already exists");
      } else {
        throw error;
      }
    }

    // 2. Create staking tiers
    console.log("Creating staking tiers...");
    try {
      await db.insert(stakingTiers).values([
        { name: "Bronze Tier", durationDays: 30, roiPercent: 5 },
        { name: "Silver Tier", durationDays: 60, roiPercent: 12 },
        { name: "Gold Tier", durationDays: 90, roiPercent: 20 },
        { name: "Platinum Tier", durationDays: 180, roiPercent: 35 },
      ]);
      console.log("✅ Staking tiers created");
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("✅ Staking tiers already exist");
      } else {
        throw error;
      }
    }

    // 3. Create admin user
    console.log("Creating admin user...");
    try {
      const [adminUser] = await db
        .insert(users)
        .values({
          email: "admin@xnrt.app",
          password: await bcrypt.hash("admin123", 12),
          role: "admin",
          createdAt: new Date(),
        })
        .returning();

      await db.insert(xnrtWallets).values({
        userId: adminUser.id,
        balance: 1000000, // 1M XNRT for testing
      });
      console.log("✅ Admin user created with 1,000,000 XNRT");
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("✅ Admin user already exists");
      } else {
        throw error;
      }
    }

    // 4. Create demo users with referral chain
    console.log("Creating demo users...");

    // Level 1 referrer
    const [referrer1] = await db
      .insert(users)
      .values({
        email: "referrer1@example.com",
        password: await bcrypt.hash("password123", 12),
        role: "user",
        createdAt: new Date(),
      })
      .returning()
      .catch(() => [null]);

    if (referrer1) {
      await db.insert(xnrtWallets).values({
        userId: referrer1.id,
        balance: 50000, // 50K XNRT
      });
    }

    // Level 2 referrer
    const [referrer2] = await db
      .insert(users)
      .values({
        email: "referrer2@example.com",
        password: await bcrypt.hash("password123", 12),
        role: "user",
        referredBy: referrer1?.id,
        createdAt: new Date(),
      })
      .returning()
      .catch(() => [null]);

    if (referrer2) {
      await db.insert(xnrtWallets).values({
        userId: referrer2.id,
        balance: 30000, // 30K XNRT
      });
    }

    // Regular user with referral chain
    const [demoUser] = await db
      .insert(users)
      .values({
        email: "demo@example.com",
        password: await bcrypt.hash("password123", 12),
        role: "user",
        referredBy: referrer2?.id,
        createdAt: new Date(),
      })
      .returning()
      .catch(() => [null]);

    if (demoUser) {
      await db.insert(xnrtWallets).values({
        userId: demoUser.id,
        balance: 25000, // 25K XNRT
      });

      // Create sample deposit
      await db.insert(deposits).values({
        userId: demoUser.id,
        amountUSDT: 250,
        xnrtIssued: 25000,
        status: "completed",
        createdAt: new Date(),
      });

      // Create sample stakes
      const tiers = await db.select().from(stakingTiers).limit(3);

      for (let i = 0; i < tiers.length; i++) {
        const tier = tiers[i];
        const stakeAmount = 5000 + i * 2000;
        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + (tier.durationDays || 30));

        await db.insert(stakes).values({
          userId: demoUser.id,
          tierId: tier.id,
          amount: stakeAmount,
          startDate,
          endDate,
        });
      }

      console.log("✅ Demo users created with referral chain");
    }

    // 5. Create sample referral rewards
    if (demoUser && referrer1 && referrer2) {
      console.log("Creating sample referral rewards...");

      await db.insert(referralRewards).values([
        {
          refereeId: demoUser.id,
          referrerId: referrer2.id,
          level: 1,
          rewardAmount: 1500, // 6% of 25000
          createdAt: new Date(),
        },
        {
          refereeId: demoUser.id,
          referrerId: referrer1.id,
          level: 2,
          rewardAmount: 750, // 3% of 25000
          createdAt: new Date(),
        },
      ]);

      console.log("✅ Sample referral rewards created");
    }

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📊 Seeded data summary:");
    console.log("- Company user (ID: 999) for referral system");
    console.log("- 4 staking tiers (Bronze, Silver, Gold, Platinum)");
    console.log("- Admin user with 1M XNRT tokens");
    console.log("- Demo users with referral chain");
    console.log("- Sample deposits, stakes, and referral rewards");
    console.log("\n🔑 Test credentials:");
    console.log("- Admin: admin@xnrt.app / admin123");
    console.log("- Demo: demo@example.com / password123");
    console.log("- Referrer1: referrer1@example.com / password123");
    console.log("- Referrer2: referrer2@example.com / password123");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase()
  .then(() => {
    console.log("\n✅ Seeding process completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seeding process failed:", error);
    process.exit(1);
  });
