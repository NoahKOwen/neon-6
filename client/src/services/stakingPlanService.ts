
import API from '../api';

export interface StakingPlan {
  id: string;
  tier: string;
  name: string;
  durationDays: number;
  dailyRate: number;
  minXNRT: number;
  maxXNRT: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateStakingPositionRequest {
  planId: string;
  amount: number;
}

export interface StakingPosition {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'cancelled';
  plan: StakingPlan;
}

export const stakingPlanService = {
  getStakingPlans: async (): Promise<StakingPlan[]> => {
    const response = await API.get('/staking/plans');
    return response.data;
  },

  createStakingPlan: async (plan: Omit<StakingPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<StakingPlan> => {
    const response = await API.post('/staking/plans', plan);
    return response.data.plan;
  },

  updateStakingPlan: async (id: string, plan: Partial<StakingPlan>): Promise<StakingPlan> => {
    const response = await API.put(`/staking/plans/${id}`, plan);
    return response.data.plan;
  },

  deleteStakingPlan: async (id: string): Promise<void> => {
    await API.delete(`/staking/plans/${id}`);
  },

  createStakingPosition: async (data: CreateStakingPositionRequest): Promise<StakingPosition> => {
    const response = await API.post('/staking/positions', data);
    return response.data.position;
  },

  getUserStakingPositions: async (): Promise<StakingPosition[]> => {
    const response = await API.get('/staking/positions');
    return response.data;
  },

  cancelStakingPosition: async (id: string): Promise<void> => {
    await API.delete(`/staking/positions/${id}`);
  }
};

// ROI calculation helper
export const calculateROI = (amount: number, dailyRate: number, days: number): number => {
  return (dailyRate / 10000) * amount * days;
};
