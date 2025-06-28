import { db } from "../server/db";
import { taskTemplates } from "../shared/schema";

interface TaskTemplate {
  title: string;
  description: string;
  link: string;
  rewardAmount: number;
  rewardType: 'XNRT' | 'loyalty';
  isActive: boolean;
}

const sampleTasks: TaskTemplate[] = [
  {
    title: "Follow us on Twitter",
    description: "Follow our official Twitter account and like our latest post",
    link: "https://twitter.com/xnrt_official",
    rewardAmount: 10,
    rewardType: "XNRT",
    isActive: true
  },
  {
    title: "Join our Telegram group",
    description: "Join our Telegram community and introduce yourself",
    link: "https://t.me/xnrt_community",
    rewardAmount: 15,
    rewardType: "XNRT",
    isActive: true
  },
  {
    title: "Subscribe to YouTube channel",
    description: "Subscribe to our YouTube channel and watch our latest video",
    link: "https://youtube.com/@xnrt",
    rewardAmount: 20,
    rewardType: "XNRT",
    isActive: true
  },
  {
    title: "Share on Facebook",
    description: "Share our platform announcement on your Facebook profile",
    link: "https://facebook.com/xnrt",
    rewardAmount: 25,
    rewardType: "XNRT",
    isActive: true
  },
  {
    title: "Write a review",
    description: "Write a positive review about XNRT on Trustpilot or similar platform",
    link: "https://trustpilot.com",
    rewardAmount: 50,
    rewardType: "XNRT",
    isActive: true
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