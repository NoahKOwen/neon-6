
import { API_BASE_URL } from '../api';

export interface MiningSession {
  id: number;
  startTime: string;
  endTime: string;
  baseReward: number;
  adBoostPercent: number;
  totalReward: number;
  status: string;
  timeRemaining: number;
  isCompleted: boolean;
  canClaim: boolean;
}

export interface MiningStatus {
  hasActiveMining: boolean;
  session?: MiningSession;
  message?: string;
}

export interface MiningHistory {
  sessions: Array<{
    id: number;
    startTime: string;
    endTime: string;
    baseReward: number;
    adBoostPercent: number;
    totalReward: number;
    status: string;
    createdAt: string;
  }>;
  totalSessions: number;
  totalRewardsClaimed: number;
}

class MiningService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  async getMiningStatus(): Promise<MiningStatus> {
    const response = await fetch(`${API_BASE_URL}/api/mining/status`, {
      headers: this.getAuthHeader()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch mining status');
    }

    return response.json();
  }

  async startMining(): Promise<{ message: string; session: any }> {
    const response = await fetch(`${API_BASE_URL}/api/mining/start`, {
      method: 'POST',
      headers: this.getAuthHeader()
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to start mining');
    }

    return data;
  }

  async watchAd(): Promise<{ message: string; session: any }> {
    const response = await fetch(`${API_BASE_URL}/api/mining/ad`, {
      method: 'POST',
      headers: this.getAuthHeader()
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to watch ad');
    }

    return data;
  }

  async claimRewards(): Promise<{ message: string; reward: any }> {
    const response = await fetch(`${API_BASE_URL}/api/mining/claim`, {
      method: 'POST',
      headers: this.getAuthHeader()
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to claim rewards');
    }

    return data;
  }

  async getMiningHistory(): Promise<MiningHistory> {
    const response = await fetch(`${API_BASE_URL}/api/mining/history`, {
      headers: this.getAuthHeader()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch mining history');
    }

    return response.json();
  }
}

export const miningService = new MiningService();
export default miningService;
