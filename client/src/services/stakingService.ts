import API from '../api';

export interface StakingTier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount?: number;
  maxAmount?: number;
}

export interface CreateStakeRequest {
  tierId: number;
  amount: number;
}

export interface Stake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  tier: StakingTier;
}

export const stakingService = {
  getStakingTiers: async (): Promise<StakingTier[]> => {
    const response = await API.get('/staking/tiers');
    return response.data;
  },

  createStake: async (data: CreateStakeRequest): Promise<Stake> => {
    const response = await API.post('/staking', data);
    return response.data;
  },

  getUserStakes: async (): Promise<Stake[]> => {
    const response = await API.get('/staking');
    return response.data;
  },

  createStakingTier: async (tier: Omit<StakingTier, 'id'>): Promise<StakingTier> => {
    const response = await API.post('/staking/tiers', tier);
    return response.data;
  }
};