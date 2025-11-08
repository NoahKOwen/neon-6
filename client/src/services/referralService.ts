
const API_BASE = '/api';

export interface ReferralReward {
  id: number;
  level: number;
  amount: number;
  refereeEmail: string;
  refereeUsername: string;
  depositAmount: number;
  createdAt: string;
}

export interface ReferralSummary {
  totalRewards: number;
  totalReferrals: number;
  levelCounts: {
    level1: number;
    level2: number;
    level3: number;
  };
}

export interface ReferralData {
  summary: ReferralSummary;
  rewards: ReferralReward[];
}

export interface ReferralCodeData {
  referralCode: string;
  shareLink: string;
  stats: ReferralSummary;
}

export const referralService = {
  async getMyRewards(): Promise<{ success: boolean; data: ReferralData; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/rewards/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch referral rewards');
    }

    return response.json();
  },

  async getMyReferralCode(): Promise<{ success: boolean; data: ReferralCodeData; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/code/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch referral code');
    }

    return response.json();
  },

  async getAllRewards(page = 1, limit = 50): Promise<{ success: boolean; data: any; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/admin/rewards?page=${page}&limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch all referral rewards');
    }

    return response.json();
  },

  async processRewards(depositId: number): Promise<{ success: boolean; data: any; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/process/${depositId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to process referral rewards');
    }

    return response.json();
  },

  async getReferralConfig(): Promise<{ success: boolean; data: any; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/admin/config`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch referral config');
    }

    return response.json();
  },

  async updateReferralConfig(config: any): Promise<{ success: boolean; data: any; message: string }> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/referral/admin/config`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error('Failed to update referral config');
    }

    return response.json();
  },
};
