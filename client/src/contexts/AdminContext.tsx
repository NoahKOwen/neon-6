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
  [key: string]: any; // Allow additional properties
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

  // Only proceed if user is authenticated and has admin role
  const isAdmin = userInfo?.role === "admin" || userInfo?.role === "moderator";
  const shouldEnableQueries = !authLoading && !!userInfo && isAdmin;
  
  // Fetch admin statistics - hooks must always be called in the same order
  const { data: stats, isLoading: statsLoading, error, refetch: refetchStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: shouldEnableQueries,
    retry: 2,
    staleTime: 30000, // 30 seconds
  });

  // Check for suspicious activities
  const checkSuspiciousActivity = async () => {
    if (!shouldEnableQueries) return;
    
    try {
      const response = await apiRequest("GET", "/api/admin/suspicious");
      const data = await response.json();
      setSuspiciousUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to check suspicious activity:", error);
      setSuspiciousUsers([]);
    }
  };

  // Ban user function
  const banUser = async (userId: number) => {
    if (!isAdmin) {
      throw new Error("Unauthorized: Admin access required");
    }
    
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
    if (shouldEnableQueries) {
      checkSuspiciousActivity();
      const interval = setInterval(checkSuspiciousActivity, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [shouldEnableQueries]);

  // Determine loading state
  const isLoading = authLoading || (shouldEnableQueries && statsLoading);

  // Ensure stats has the correct type
  const validStats: AdminStats | null = stats && typeof stats === 'object' && 'totalUsers' in stats 
    ? stats as AdminStats 
    : null;

  const value: AdminContextType = {
    stats: shouldEnableQueries ? validStats : null,
    isLoading,
    error: shouldEnableQueries ? (error as Error | null) : null,
    refetchStats: shouldEnableQueries ? refetchStats : () => {},
    banUser,
    suspiciousUsers: shouldEnableQueries ? suspiciousUsers : [],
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