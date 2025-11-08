import { db } from '../server/db';
import { stakingTiers } from '../shared/schema';
import { eq } from 'drizzle-orm';

async function updateStakingTiers() {
  const tiersData = [
    {
      name: 'Elite',
      duration: 7,
      dailyRate: '110', // 110 XNRT per 10K XNRT per day
      roiPercent: '6.35375',
      minAmount: '100000', // 100K XNRT
      maxAmount: '300000', // 300K XNRT
      description: 'Elite tier with 7-day lock period and 6.35% ROI'
    },
    {
      name: 'Master',
      duration: 15,
      dailyRate: '120', // 120 XNRT per 10K XNRT per day
      roiPercent: '16.525',
      minAmount: '50000', // 50K XNRT
      maxAmount: '400000', // 400K XNRT
      description: 'Master tier with 15-day lock period and 16.53% ROI'
    },
    {
      name: 'Legend',
      duration: 21,
      dailyRate: '130', // 130 XNRT per 10K XNRT per day
      roiPercent: '25.70875',
      minAmount: '20000', // 20K XNRT
      maxAmount: '500000', // 500K XNRT
      description: 'Legend tier with 21-day lock period and 25.71% ROI'
    },
    {
      name: 'Silver',
      duration: 30,
      dailyRate: '140', // 140 XNRT per 10K XNRT per day
      roiPercent: '40.225',
      minAmount: '2000', // 2K XNRT
      maxAmount: '1000000', // 1M XNRT
      description: 'Silver tier with 30-day lock period and 40.23% ROI'
    },
    {
      name: 'Gold',
      duration: 45,
      dailyRate: '150', // 150 XNRT per 10K XNRT per day
      roiPercent: '65.40625',
      minAmount: '5000', // 5K XNRT
      maxAmount: '1000000', // 1M XNRT
      description: 'Gold tier with 45-day lock period and 65.41% ROI'
    },
    {
      name: 'Platinum',
      duration: 90,
      dailyRate: '170', // 170 XNRT per 10K XNRT per day
      roiPercent: '154.2813',
      minAmount: '10000', // 10K XNRT
      maxAmount: '250000', // 250K XNRT
      description: 'Platinum tier with 90-day lock period and 154.28% ROI'
    },
    {
      name: 'Diamond',
      duration: 120,
      dailyRate: '180', // 180 XNRT per 10K XNRT per day
      roiPercent: '217.975',
      minAmount: '30000', // 30K XNRT
      maxAmount: '250000', // 250K XNRT
      description: 'Diamond tier with 120-day lock period and 217.98% ROI'
    },
    {
      name: 'Emerald',
      duration: 150,
      dailyRate: '190', // 190 XNRT per 10K XNRT per day
      roiPercent: '280.1875',
      minAmount: '10000', // 10K XNRT
      maxAmount: '250000', // 250K XNRT
      description: 'Emerald tier with 150-day lock period and 280.19% ROI'
    },
    {
      name: 'Ruby',
      duration: 180,
      dailyRate: '200', // 200 XNRT per 10K XNRT per day
      roiPercent: '354.25',
      minAmount: '10000', // 10K XNRT
      maxAmount: '250000', // 250K XNRT
      description: 'Ruby tier with 180-day lock period and 354.25% ROI'
    },
    {
      name: 'Sapphire',
      duration: 270,
      dailyRate: '220', // 220 XNRT per 10K XNRT per day
      roiPercent: '585.525',
      minAmount: '10000', // 10K XNRT
      maxAmount: '100000', // 100K XNRT
      description: 'Sapphire tier with 270-day lock period and 585.53% ROI'
    },
    {
      name: 'Mythic',
      duration: 365,
      dailyRate: '250', // 250 XNRT per 10K XNRT per day
      roiPercent: '899.8438',
      minAmount: '20000', // 20K XNRT
      maxAmount: '500000', // 500K XNRT
      description: 'Mythic tier with 365-day lock period and 899.84% ROI'
    }
  ];

  try {
    // Update each tier
    for (const tier of tiersData) {
      const result = await db.execute(`
        UPDATE staking_tiers 
        SET duration_days = ${tier.duration},
            daily_rate = ${tier.dailyRate},
            roi_percent = ${tier.roiPercent},
            min_amount = ${tier.minAmount},
            max_amount = ${tier.maxAmount}
        WHERE name = '${tier.name}'
      `);
    }

    console.log('✅ All staking tiers updated successfully!');
    
    // Verify the updates
    const result = await db.execute('SELECT * FROM staking_tiers ORDER BY id');
    console.log('\nUpdated tiers:');
    result.rows.forEach((tier: any) => {
      console.log(`${tier.name}: ${tier.duration_days} days, Daily Rate: ${tier.daily_rate} per 10K XNRT, ROI: ${tier.roi_percent}%`);
    });
    
  } catch (error) {
    console.error('❌ Error updating staking tiers:', error);
  } finally {
    process.exit(0);
  }
}

updateStakingTiers();