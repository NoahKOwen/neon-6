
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
  }
};
