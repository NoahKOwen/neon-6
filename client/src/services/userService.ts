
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
  // Admin profile enhancements
  displayName?: string;
  isAdmin?: boolean;
  hasElevatedPermissions?: boolean;
  requiresWalletForFinancial?: boolean;
}

export interface UserStats {
  totalBalance: number;
  activeStakes: number;
  totalEarnings: number;
  referralCount: number;
}

export interface UpdateUserData {
  username?: string;
  walletAddress?: string;
}

export async function getCurrentUser(token: string): Promise<UserProfile> {
  const res = await fetch("/api/user/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch user info");
  }

  return res.json();
}

export async function updateUser(data: UpdateUserData, token: string): Promise<UserProfile> {
  const res = await fetch("/api/user/update", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to update user info");
  }

  return res.json();
}

export async function getUserStats(): Promise<UserStats> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No authentication token found");
  }

  const [walletRes, stakingRes] = await Promise.all([
    fetch('/api/wallet', {
      headers: { Authorization: `Bearer ${token}` }
    }),
    fetch('/api/staking', {
      headers: { Authorization: `Bearer ${token}` }
    })
  ]);

  const walletData = walletRes.ok ? await walletRes.json() : null;
  const stakingData = stakingRes.ok ? await stakingRes.json() : [];

  return {
    totalBalance: walletData?.xnrtBalance || 0,
    activeStakes: stakingData.length || 0,
    totalEarnings: stakingData.reduce((sum: number, stake: any) => sum + (stake.currentValue || 0), 0),
    referralCount: 0
  };
}

export const userService = {
  getCurrentUser: async (): Promise<UserProfile> => {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }
    return getCurrentUser(token);
  },

  updateUser: async (data: UpdateUserData): Promise<UserProfile> => {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }
    return updateUser(data, token);
  },

  getUserStats: getUserStats
};
