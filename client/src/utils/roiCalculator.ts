// XNRT Staking ROI Calculator with Clean Logic
// Based on user specifications with fee calculation

export interface ROICalculationResult {
  earningAtMaturity: number;
  totalReturn: number;
  fee: number;
  netReceived: number;
  roiAfterFee: number;
  roiPercent: number;
}

export interface StakingTierData {
  id: string;
  name: string;
  durationDays: number;
  dailyPer10K: number;
  minXNRT: number;
  maxXNRT: number;
  usdtMin?: number;
  usdtMax?: number;
}

// Clean ROI calculation formula as provided by user
export function calculateStakingReturns(
  xnrtAmount: number, 
  days: number, 
  dailyPer10K: number
): ROICalculationResult {
  const dailyEarning = (dailyPer10K / 10000) * xnrtAmount;
  const earningAtMaturity = dailyEarning * days;
  const totalReturn = xnrtAmount + earningAtMaturity;
  const fee = totalReturn * 0.0125; // 1.25% fee
  const netReceived = totalReturn - fee;
  const roiAfterFee = netReceived - xnrtAmount;
  const roiPercent = (roiAfterFee / xnrtAmount) * 100;

  return {
    earningAtMaturity,
    totalReturn,
    fee,
    netReceived,
    roiAfterFee,
    roiPercent
  };
}

// Conversion utilities
export const USDT_TO_XNRT_RATE = 100; // 1 USDT = 100 XNRT

export function usdtToXnrt(usdtAmount: number): number {
  return usdtAmount * USDT_TO_XNRT_RATE;
}

export function xnrtToUsdt(xnrtAmount: number): number {
  return xnrtAmount / USDT_TO_XNRT_RATE;
}

// Validation functions
export function validateStakeAmount(
  amount: number, 
  tier: StakingTierData, 
  currency: 'USDT' | 'XNRT' = 'XNRT'
): { isValid: boolean; message?: string } {
  if (amount <= 0) {
    return { isValid: false, message: 'Amount must be greater than 0' };
  }

  if (currency === 'USDT') {
    const usdtMin = tier.usdtMin || xnrtToUsdt(tier.minXNRT);
    const usdtMax = tier.usdtMax || xnrtToUsdt(tier.maxXNRT);
    
    if (amount < usdtMin) {
      return { isValid: false, message: `Minimum stake for ${tier.name} is ${usdtMin.toLocaleString()} USDT` };
    }
    if (amount > usdtMax) {
      return { isValid: false, message: `Maximum stake for ${tier.name} is ${usdtMax.toLocaleString()} USDT` };
    }
  } else {
    if (amount < tier.minXNRT) {
      return { isValid: false, message: `Minimum stake for ${tier.name} is ${tier.minXNRT.toLocaleString()} XNRT` };
    }
    if (amount > tier.maxXNRT) {
      return { isValid: false, message: `Maximum stake for ${tier.name} is ${tier.maxXNRT.toLocaleString()} XNRT` };
    }
  }

  return { isValid: true };
}

// Format currency values
export function formatCurrency(amount: number, currency: 'USDT' | 'XNRT' = 'XNRT', decimals: number = 2): string {
  return `${amount.toLocaleString('en-US', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  })} ${currency}`;
}

// Calculate ROI percentage for display
export function calculateROIPercentage(
  xnrtAmount: number, 
  days: number, 
  dailyPer10K: number
): number {
  const result = calculateStakingReturns(xnrtAmount, days, dailyPer10K);
  return result.roiPercent;
}

// Get tier recommendation based on amount and preferred duration
export function recommendTier(
  amount: number, 
  preferredDuration: number, 
  tiers: StakingTierData[], 
  currency: 'USDT' | 'XNRT' = 'XNRT'
): StakingTierData | null {
  const xnrtAmount = currency === 'USDT' ? usdtToXnrt(amount) : amount;
  
  // Filter tiers that can accommodate the amount
  const eligibleTiers = tiers.filter(tier => {
    return xnrtAmount >= tier.minXNRT && xnrtAmount <= tier.maxXNRT;
  });

  if (eligibleTiers.length === 0) return null;

  // Find tier closest to preferred duration
  return eligibleTiers.reduce((best, current) => {
    const bestDiff = Math.abs(best.durationDays - preferredDuration);
    const currentDiff = Math.abs(current.durationDays - preferredDuration);
    return currentDiff < bestDiff ? current : best;
  });
}

// Calculate maximum possible earnings for a tier
export function calculateMaxEarnings(tier: StakingTierData): ROICalculationResult {
  return calculateStakingReturns(tier.maxXNRT, tier.durationDays, tier.dailyPer10K);
}

// Calculate daily earnings for display
export function calculateDailyEarnings(
  xnrtAmount: number, 
  dailyPer10K: number
): number {
  return (dailyPer10K / 10000) * xnrtAmount;
}