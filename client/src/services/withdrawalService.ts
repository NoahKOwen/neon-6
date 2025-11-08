
import api from '../api';

export interface Withdrawal {
  id: number;
  userId: number;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WithdrawalStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  totalAmount: number;
  pendingAmount: number;
}

export const withdrawalService = {
  // User functions
  createWithdrawal: async (amount: number): Promise<Withdrawal> => {
    const response = await api.post('/api/withdrawal', { amount });
    return response.data.data;
  },

  getUserWithdrawals: async (): Promise<Withdrawal[]> => {
    const response = await api.get('/api/withdrawal/my');
    return response.data.data;
  },

  // Admin functions
  getAllWithdrawals: async (status?: string, page = 1, limit = 10): Promise<{
    data: Withdrawal[];
    pagination: { page: number; limit: number };
  }> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await api.get(`/api/withdrawal/all?${params}`);
    return response.data;
  },

  updateWithdrawalStatus: async (
    id: number, 
    status: string, 
    adminNote?: string
  ): Promise<Withdrawal> => {
    const response = await api.put(`/api/withdrawal/${id}/status`, {
      status,
      adminNote
    });
    return response.data.data;
  },

  getWithdrawalStats: async (): Promise<WithdrawalStats> => {
    const response = await api.get('/api/withdrawal/stats');
    return response.data.data;
  }
};
