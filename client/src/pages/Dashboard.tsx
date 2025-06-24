import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  TrendingUp,
  Users,
  Clock,
  User,
  CheckCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface UserInfo {
  userId: number;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  kycStatus: string;
}

interface WalletData {
  balance: number;
  userId: number;
}

interface CheckinStatus {
  checkedInToday: boolean;
  lastCheckin?: string;
  streak?: number;
}

const Dashboard = () => {
  const { userInfo } = useAuth();

  const { data: wallet } = useQuery<WalletData>({
    queryKey: ["/api/wallet"],
  });

  const { data: checkinStatus } = useQuery<CheckinStatus>({
    queryKey: ["/api/checkin/status"],
  });

  const { data: stakes } = useQuery({
    queryKey: ["/api/staking"],
  });

  // User info is now provided by AuthContext

  const handleCheckin = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast({ title: "Success", description: "Checked in successfully! +1 XNRT" });
        queryClient.invalidateQueries({ queryKey: ["/api/checkin/status"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      } else {
        const error = await response.json();
        toast({ title: "Error", description: error.error || "Failed to check in", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to check in", variant: "destructive" });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">🚀 Welcome to XNRT Dashboard</h1>

      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold">💰 Wallet Balance</h2>
        <p className="text-2xl text-green-600">
          {wallet ? `${wallet.balance} XNRT` : "Loading..."}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold">📅 Daily Check-In</h2>
        {checkinStatus?.checkedInToday ? (
          <p className="text-green-600">✓ Checked in today</p>
        ) : (
          <button
            onClick={handleCheckin}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            ✅ Check In Now (Earn 1 XNRT)
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md p-4">
        <h2 className="text-xl font-semibold">📊 Quick Links</h2>
        <ul className="list-disc pl-5 mt-2">
          <li>
            <a href="/wallet" className="text-blue-600 underline">
              Wallet
            </a>
          </li>
          <li>
            <a href="/stake" className="text-blue-600 underline">
              Staking Plans
            </a>
          </li>
          <li>
            <a href="/mining" className="text-blue-600 underline">
              Mining
            </a>
          </li>
          <li>
            <a href="/tasks" className="text-blue-600 underline">
              Tasks
            </a>
          </li>
          <li>
            <a href="/loan" className="text-blue-600 underline">
              Loan Request
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
