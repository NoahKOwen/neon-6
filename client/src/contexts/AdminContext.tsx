import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AdminStats {
  totalUsers: number;
  totalAdmins: number;
  verifiedUsers: number;
  activeUsers: number;
  totalStaked: number;
  recentUsers: number;
  totalDeposits: number;
  dailyActiveUsers: number;
  monthlyRewardPayouts: number;
  referralTreeDepth: number;
  suspiciousActivities: any[];
}

interface AdminContextType {
  stats: AdminStats | null;
  isLoading: boolean;
  error: Error | null;
  refetchStats: () => void;
  banUser: (userId: number) => Promise<void>;
  suspiciousUsers: any[];
  checkSuspiciousActivity: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | null>(null);

export const AdminProvider = ({ children }: { children: React.ReactNode }) => {
  const { userInfo, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [suspiciousUsers, setSuspiciousUsers] = useState<any[]>([]);

  console.log("AdminContext - userInfo:", userInfo, "authLoading:", authLoading);

  // Wait for auth to complete before making admin queries
  if (authLoading || !userInfo) {
    return (
      <AdminContext.Provider value={{
        stats: null,
        isLoading: true,
        error: null,
        refetchStats: () => {},
        banUser: async () => {},
        suspiciousUsers: [],
        checkSuspiciousActivity: async () => {},
      }}>
        {children}
      </AdminContext.Provider>
    );
  }

  // Only proceed if user is authenticated and has admin role
  const isAdmin = userInfo?.role === "admin" || userInfo?.role === "moderator";
  
  // Fetch admin statistics
  const { data: stats, isLoading, error, refetch: refetchStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: isAdmin,
  });

  // Check for suspicious activities
  const checkSuspiciousActivity = async () => {
    try {
      const data = await apiRequest("/api/admin/suspicious", "GET");
      setSuspiciousUsers(data || []);
    } catch (error) {
      console.error("Failed to check suspicious activity:", error);
    }
  };

  // Ban user function
  const banUser = async (userId: number) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/ban`, "POST");
      // Refresh stats and user list
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
    } catch (error) {
      console.error("Failed to ban user:", error);
      throw error;
    }
  };

  // Auto-check suspicious activity for admins
  useEffect(() => {
    if (userInfo?.role === "admin") {
      checkSuspiciousActivity();
      const interval = setInterval(checkSuspiciousActivity, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [userInfo?.role]);

  const value: AdminContextType = {
    stats: stats || null,
    isLoading,
    error: error as Error | null,
    refetchStats,
    banUser,
    suspiciousUsers,
    checkSuspiciousActivity,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
};