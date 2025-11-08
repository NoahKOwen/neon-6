import API from '../api';

export interface Wallet {
  balance: number;
  userId: number;
}

export interface Deposit {
  id: number;
  amountUSDT: number;
  xnrtIssued: number;
  status: string;
  createdAt: string;
}

export interface DepositRequest {
  amountUSDT: number;
}

export const walletService = {
  getWallet: async (): Promise<Wallet> => {
    const response = await API.get('/wallet');
    return response.data;
  },

  getDeposits: async (): Promise<Deposit[]> => {
    const response = await API.get('/deposits');
    return response.data;
  },

  createDeposit: async (data: DepositRequest): Promise<Deposit> => {
    const response = await API.post('/deposit', data);
    return response.data;
  }
};