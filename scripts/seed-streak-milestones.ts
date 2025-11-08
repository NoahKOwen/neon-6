import { db } from '../server/db';
import { streakMilestones } from '../shared/schema';

// Define streak milestones for different activity types
const milestones = [
  // Login Streaks
  {
    streakType: 'login',
    dayCount: 3,
    rewardType: 'XNRT' as const,
    rewardAmount: "5",
    description: '3-day login streak milestone',
    isActive: true
  },
  {
    streakType: 'login',
    dayCount: 7,
    rewardType: 'XNRT' as const,
    rewardAmount: "15",
    description: '7-day login streak milestone',
    isActive: true
  },
  {
    streakType: 'login',
    dayCount: 30,
    rewardType: 'XNRT' as const,
    rewardAmount: "100",
    description: '30-day login streak milestone',
    isActive: true
  },
  {
    streakType: 'login',
    dayCount: 100,
    rewardType: 'XNRT' as const,
    rewardAmount: "500",
    description: '100-day login streak milestone',
    isActive: true
  },

  // Task Completion Streaks
  {
    streakType: 'task_completion',
    dayCount: 3,
    rewardType: 'XNRT' as const,
    rewardAmount: "25",
    description: '3-day task completion streak',
    isActive: true
  },
  {
    streakType: 'task_completion',
    dayCount: 7,
    rewardType: 'XNRT' as const,
    rewardAmount: "75",
    description: '7-day task completion streak',
    isActive: true
  },
  {
    streakType: 'task_completion',
    dayCount: 15,
    rewardType: 'XNRT' as const,
    rewardAmount: "200",
    description: '15-day task completion streak',
    isActive: true
  },
  {
    streakType: 'task_completion',
    dayCount: 30,
    rewardType: 'XNRT' as const,
    rewardAmount: "500",
    description: '30-day task completion streak',
    isActive: true
  },

  // Mining Session Streaks
  {
    streakType: 'mining_session',
    dayCount: 7,
    rewardType: 'XNRT' as const,
    rewardAmount: "50",
    description: '7-day mining streak milestone',
    isActive: true
  },
  {
    streakType: 'mining_session',
    dayCount: 15,
    rewardType: 'XNRT' as const,
    rewardAmount: "150",
    description: '15-day mining streak milestone',
    isActive: true
  },
  {
    streakType: 'mining_session',
    dayCount: 30,
    rewardType: 'XNRT' as const,
    rewardAmount: "400",
    description: '30-day mining streak milestone',
    isActive: true
  },

  // Daily Check-in Streaks
  {
    streakType: 'daily_checkin',
    dayCount: 7,
    rewardType: 'XNRT' as const,
    rewardAmount: "20",
    description: '7-day check-in streak milestone',
    isActive: true
  },
  {
    streakType: 'daily_checkin',
    dayCount: 30,
    rewardType: 'XNRT' as const,
    rewardAmount: "100",
    description: '30-day check-in streak milestone',
    isActive: true
  },
  {
    streakType: 'daily_checkin',
    dayCount: 60,
    rewardType: 'XNRT' as const,
    rewardAmount: "250",
    description: '60-day check-in streak milestone',
    isActive: true
  },

  // Staking Activity Streaks
  {
    streakType: 'stake_created',
    dayCount: 3,
    rewardType: 'XNRT' as const,
    rewardAmount: "100",
    description: '3 stakes created milestone',
    isActive: true
  },
  {
    streakType: 'stake_created',
    dayCount: 7,
    rewardType: 'XNRT' as const,
    rewardAmount: "300",
    description: '7 stakes created milestone',
    isActive: true
  },
  {
    streakType: 'stake_created',
    dayCount: 15,
    rewardType: 'XNRT' as const,
    rewardAmount: "750",
    description: '15 stakes created milestone',
    isActive: true
  }
];

async function seedStreakMilestones() {
  try {
    console.log('🏆 Seeding streak milestones...');

    // Check if milestones already exist
    const existingMilestones = await db.select().from(streakMilestones).limit(1);
    
    if (existingMilestones.length > 0) {
      console.log('⚠️ Streak milestones already exist. Skipping seed process.');
      return;
    }

    // Insert milestones
    const inserted = await db.insert(streakMilestones).values(
      milestones.map(milestone => ({
        streakType: milestone.streakType,
        dayCount: milestone.dayCount,
        rewardType: milestone.rewardType,
        rewardAmount: milestone.rewardAmount,
        description: milestone.description,
        isActive: milestone.isActive
      }))
    ).returning();
    
    console.log(`✅ Successfully seeded ${inserted.length} streak milestones`);
    console.log('📊 Milestone breakdown:');
    
    const breakdown = milestones.reduce((acc, m) => {
      acc[m.streakType] = (acc[m.streakType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    Object.entries(breakdown).forEach(([type, count]) => {
      console.log(`   - ${type}: ${count} milestones`);
    });

    console.log('🎯 Total XNRT rewards available:', 
      milestones.reduce((sum, m) => sum + (parseInt(m.rewardAmount) || 0), 0)
    );

  } catch (error) {
    console.error('❌ Error seeding streak milestones:', error);
    throw error;
  }
}

// Run if called directly
seedStreakMilestones()
  .then(() => {
    console.log('🏁 Streak milestones seeding completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  });

export { seedStreakMilestones };