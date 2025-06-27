export const stakingTiers = [
  { name: "Mythic", min: 20000, max: 500000, duration: 365, roi: 899.8 },
  { name: "Sapphire", min: 10000, max: 250000, duration: 270, roi: 585.3 },
  { name: "Ruby", min: 10000, max: 250000, duration: 180, roi: 354.3 },
  { name: "Emerald", min: 10000, max: 250000, duration: 150, roi: 280.2 },
  { name: "Diamond", min: 30000, max: 250000, duration: 120, roi: 218.0 },
  { name: "Platinum", min: 10000, max: 250000, duration: 90, roi: 154.3 },
  { name: "Enhanced Premium", min: 0, max: 1000000, duration: 180, roi: 125.8 },
  { name: "Gold", min: 5000, max: 1000000, duration: 45, roi: 65.4 },
  { name: "Silver", min: 2000, max: 1000000, duration: 30, roi: 40.2 },
  { name: "Legend", min: 20000, max: 500000, duration: 21, roi: 25.7 },
  { name: "Master", min: 50000, max: 400000, duration: 15, roi: 16.5 },
  { name: "Elite", min: 100000, max: 300000, duration: 7, roi: 6.4 }
];

export interface StakingTier {
  name: string;
  min: number;
  max: number;
  duration: number;
  roi: number;
}

export function findMatchingTier(amount: number): StakingTier | null {
  // Sort tiers by ROI descending to match the best tier first
  const sortedTiers = [...stakingTiers].sort((a, b) => b.roi - a.roi);
  
  for (const tier of sortedTiers) {
    if (amount >= tier.min && amount <= tier.max) {
      return tier;
    }
  }
  
  return null;
}

export function calculateStakeReturns(amount: number, tier: StakingTier) {
  const profit = (amount * tier.roi) / 100;
  const total = amount + profit;
  
  return {
    amount,
    tier: tier.name,
    roi: tier.roi,
    duration: tier.duration,
    profit,
    total
  };
}