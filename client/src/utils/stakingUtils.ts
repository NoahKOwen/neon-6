// Staking utility functions for the XNRT platform

/**
 * Format XNRT amount with comma separators
 */
export const formatXNRT = (amount: number): string => {
  return new Intl.NumberFormat('en-US').format(amount);
};

/**
 * Calculate total return (principal + reward)
 */
export const calculateTotalReturn = (principal: number, reward: number): number => {
  return principal + reward;
};

/**
 * Calculate ROI percentage
 */
export const calculateROIPercentage = (principal: number, reward: number): number => {
  if (principal === 0) return 0;
  return (reward / principal) * 100;
};

/**
 * Format duration in days to human-readable format
 */
export const formatDuration = (days: number): string => {
  if (days < 30) return `${days} days`;
  if (days < 365) {
    const months = Math.floor(days / 30);
    return months === 1 ? '1 month' : `${months} months`;
  }
  const years = Math.floor(days / 365);
  return years === 1 ? '1 year' : `${years} years`;
};

/**
 * Get tier color based on tier name
 */
export const getTierColor = (tierName: string): string => {
  const colors: Record<string, string> = {
    'Elite': 'from-purple-500 to-purple-700',
    'Master': 'from-indigo-500 to-indigo-700',
    'Legend': 'from-orange-500 to-orange-700',
    'Silver': 'from-gray-400 to-gray-600',
    'Gold': 'from-yellow-500 to-yellow-700',
    'Platinum': 'from-slate-600 to-slate-800',
    'Diamond': 'from-cyan-400 to-cyan-600',
    'Emerald': 'from-emerald-500 to-emerald-700',
    'Ruby': 'from-red-500 to-red-700',
    'Sapphire': 'from-blue-500 to-blue-700',
    'Mythic': 'from-pink-500 to-purple-700',
  };
  return colors[tierName] || 'from-gray-500 to-gray-700';
};

/**
 * Get tier icon based on tier name
 */
export const getTierIcon = (tierName: string): string => {
  const icons: Record<string, string> = {
    'Elite': '⚡',
    'Master': '🏆',
    'Legend': '🌟',
    'Silver': '🥈',
    'Gold': '🥇',
    'Platinum': '💎',
    'Diamond': '💠',
    'Emerald': '💚',
    'Ruby': '❤️',
    'Sapphire': '💙',
    'Mythic': '🔮',
  };
  return icons[tierName] || '✨';
};

/**
 * Validate staking amount against tier limits
 */
export const validateStakingAmount = (
  amount: number,
  minAmount: number,
  maxAmount: number
): { isValid: boolean; error?: string } => {
  if (amount < minAmount) {
    return {
      isValid: false,
      error: `Minimum staking amount is ${formatXNRT(minAmount)} XNRT`,
    };
  }
  if (amount > maxAmount) {
    return {
      isValid: false,
      error: `Maximum staking amount is ${formatXNRT(maxAmount)} XNRT`,
    };
  }
  return { isValid: true };
};

/**
 * Calculate daily earnings based on staking amount and daily rate
 */
export const calculateDailyEarnings = (amount: number, dailyRate: number): number => {
  return (amount / 10000) * dailyRate;
};

/**
 * Format date to readable format
 */
export const formatDate = (date: Date | string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Calculate days remaining for a stake
 */
export const calculateDaysRemaining = (endDate: Date | string): number => {
  const end = new Date(endDate);
  const now = new Date();
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

/**
 * Get stake status based on dates
 */
export const getStakeStatus = (
  startDate: Date | string,
  endDate: Date | string
): 'active' | 'completed' | 'upcoming' => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (now < start) return 'upcoming';
  if (now > end) return 'completed';
  return 'active';
};

/**
 * Calculate progress percentage for active stakes
 */
export const calculateStakeProgress = (
  startDate: Date | string,
  endDate: Date | string
): number => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (now <= start) return 0;
  if (now >= end) return 100;
  
  const totalDuration = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();
  
  return Math.round((elapsed / totalDuration) * 100);
};