import { db } from '../server/db';
import { stakingTiers } from '../shared/schema';

const tiers = [
  {
    name: 'Elite',
    duration: 7,
    dailyRate: '1.10',
    roiPercent: '6.35',
    minAmount: '100000',
    maxAmount: '300000',
    description: 'Elite tier with 7-day lock period and 6.35% ROI'
  },
  {
    name: 'Master',
    duration: 15,
    dailyRate: '0.24',
    roiPercent: '16.53',
    minAmount: '50000',
    maxAmount: '400000',
    description: 'Master tier with 15-day lock period and 16.53% ROI'
  },
  {
    name: 'Legend',
    duration: 21,
    dailyRate: '0.65',
    roiPercent: '25.71',
    minAmount: '20000',
    maxAmount: '500000',
    description: 'Legend tier with 21-day lock period and 25.71% ROI'
  },
  {
    name: 'Silver',
    duration: 30,
    dailyRate: '0.59',
    roiPercent: '40.23',
    minAmount: '2000',
    maxAmount: '1000000',
    description: 'Silver tier with 30-day lock period and 40.23% ROI'
  },
  {
    name: 'Gold',
    duration: 45,
    dailyRate: '0.64',
    roiPercent: '65.41',
    minAmount: '5000',
    maxAmount: '1000000',
    description: 'Gold tier with 45-day lock period and 65.41% ROI'
  },
  {
    name: 'Platinum',
    duration: 90,
    dailyRate: '0.76',
    roiPercent: '154.28',
    minAmount: '10000',
    maxAmount: '250000',
    description: 'Platinum tier with 90-day lock period and 154.28% ROI'
  },
  {
    name: 'Diamond',
    duration: 120,
    dailyRate: '0.80',
    roiPercent: '217.98',
    minAmount: '30000',
    maxAmount: '250000',
    description: 'Diamond tier with 120-day lock period and 217.98% ROI'
  },
  {
    name: 'Emerald',
    duration: 150,
    dailyRate: '0.81',
    roiPercent: '280.19',
    minAmount: '10000',
    maxAmount: '250000',
    description: 'Emerald tier with 150-day lock period and 280.19% ROI'
  },
  {
    name: 'Ruby',
    duration: 180,
    dailyRate: '0.85',
    roiPercent: '354.25',
    minAmount: '10000',
    maxAmount: '250000',
    description: 'Ruby tier with 180-day lock period and 354.25% ROI'
  },
  {
    name: 'Sapphire',
    duration: 270,
    dailyRate: '0.93',
    roiPercent: '585.33',
    minAmount: '10000',
    maxAmount: '250000',
    description: 'Sapphire tier with 270-day lock period and 585.33% ROI'
  },
  {
    name: 'Mythic',
    duration: 365,
    dailyRate: '1.06',
    roiPercent: '899.84',
    minAmount: '20000',
    maxAmount: '500000',
    description: 'Mythic tier with 365-day lock period and 899.84% ROI'
  }
];

async function seedStakingTiers() {
  try {
    console.log('🌱 Seeding staking tiers...');
    
    // Check if tiers already exist
    const existingTiers = await db.select().from(stakingTiers);
    
    if (existingTiers.length > 0) {
      console.log(`⚠️ Found ${existingTiers.length} existing staking tiers. Skipping seed to avoid conflicts.`);
      console.log('Existing tiers:');
      existingTiers.forEach(tier => {
        console.log(`  - ${tier.name}: ${tier.duration} days, ${tier.roiPercent}% ROI`);
      });
      process.exit(0);
    }
    
    // Insert new tiers
    const insertedTiers = await db.insert(stakingTiers).values(tiers).returning();
    
    console.log(`✅ Inserted ${insertedTiers.length} staking tiers:`);
    insertedTiers.forEach(tier => {
      console.log(`  - ${tier.name}: ${tier.duration} days, ${tier.roiPercent}% ROI`);
    });
    
    console.log('🎉 Staking tiers seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding staking tiers:', error);
    process.exit(1);
  }
}

seedStakingTiers();