import { db } from "../server/db";
import { taskTemplates } from "../shared/schema";

interface TaskTemplate {
  title: string;
  description: string;
  link: string;
  rewardAmount: number;
  rewardType: 'XNRT' | 'loyalty';
  isActive: boolean;
  startDate?: Date;
  endDate?: Date;
  dailyLimit?: number;
  loyaltyPoints?: number;
}

const sampleTasks: TaskTemplate[] = [
  {
    title: "Follow us on Twitter",
    description: "Follow our official Twitter account and like our latest post",
    link: "https://twitter.com/xnrt_official",
    rewardAmount: 10,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 1,
    loyaltyPoints: 5
  },
  {
    title: "Join our Telegram group",
    description: "Join our Telegram community and introduce yourself",
    link: "https://t.me/xnrt_community",
    rewardAmount: 15,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 1,
    loyaltyPoints: 8
  },
  {
    title: "Subscribe to YouTube channel",
    description: "Subscribe to our YouTube channel and watch our latest video",
    link: "https://youtube.com/@xnrt",
    rewardAmount: 20,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 1,
    loyaltyPoints: 10
  },
  {
    title: "Share on Facebook",
    description: "Share our platform announcement on your Facebook profile",
    link: "https://facebook.com/xnrt",
    rewardAmount: 25,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 1,
    loyaltyPoints: 12
  },
  {
    title: "Write a review",
    description: "Write a positive review about XNRT on Trustpilot or similar platform",
    link: "https://trustpilot.com",
    rewardAmount: 50,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 1,
    loyaltyPoints: 20
  },
  {
    title: "🎉 LIMITED: New Year Launch Bonus",
    description: "Complete this special launch task to celebrate our platform launch! Available for limited time only.",
    link: "https://xnrt.platform/launch-event",
    rewardAmount: 100,
    rewardType: "XNRT",
    isActive: true,
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    dailyLimit: 1,
    loyaltyPoints: 30
  },
  {
    title: "📱 Daily Check-in Bonus",
    description: "Visit our platform daily and claim your attendance reward. Can be done multiple times per day!",
    link: "https://xnrt.platform/daily-checkin",
    rewardAmount: 5,
    rewardType: "XNRT",
    isActive: true,
    dailyLimit: 3,
    loyaltyPoints: 2
  },
  {
    title: "🚀 Early Adopter Reward",
    description: "Be among the first 1000 users to join our platform and get exclusive rewards",
    link: "https://xnrt.platform/early-adopter",
    rewardAmount: 75,
    rewardType: "XNRT",
    isActive: true,
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    dailyLimit: 1,
    loyaltyPoints: 25
  }
];

async function seedTasks() {
  try {
    console.log("Starting task seeding...");

    // Check if tasks already exist
    const existingTasks = await db.select().from(taskTemplates).limit(1);
    
    if (existingTasks.length > 0) {
      console.log("Tasks already exist. Skipping seeding.");
      return;
    }

    // Insert sample tasks
    await db.insert(taskTemplates).values(sampleTasks);
    
    console.log(`Successfully seeded ${sampleTasks.length} task templates`);
    
    // Verify insertion
    const insertedTasks = await db.select().from(taskTemplates);
    console.log(`Total tasks in database: ${insertedTasks.length}`);
    
  } catch (error) {
    console.error("Error seeding tasks:", error);
  }
}

// Run the seeding
seedTasks().then(() => {
  console.log("Task seeding completed");
  process.exit(0);
}).catch((error) => {
  console.error("Task seeding failed:", error);
  process.exit(1);
});

export { seedTasks };