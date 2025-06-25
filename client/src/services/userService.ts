
import API from '../api';

export interface UserProfile {
  id: number;
  username: string | null;
  email: string;
  walletAddress: string | null;
  role: string;
  kycStatus: 'pending' | 'approved' | 'rejected';
  balance: string;
  referralCode: string;
  referredBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserData {
  username?: string;
  walletAddress?: string;
}

export const userService = {
  getCurrentUser: async (): Promise<UserProfile> => {
    const response = await API.get('/user/me');
    return response.data;
  },

  updateUser: async (data: UpdateUserData): Promise<UserProfile> => {
    const response = await API.patch('/user/update', data);
    return response.data;
  }
};
