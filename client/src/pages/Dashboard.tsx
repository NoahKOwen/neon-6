import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import StakingRoiChart from "../components/StakingRoiChart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";

interface WalletData {
  balance: number;
  userId: number;
}

interface CheckinStatus {
  checkedInToday: boolean;
  lastCheckin?: string;
  streak?: number;
}

export default function Dashboard() {
  const { userInfo, logout } = useAuth();

  const { data: wallet } = useQuery<WalletData>({
    queryKey: ["/api/wallet"],
  });

  const { data: checkinStatus } = useQuery<CheckinStatus>({
    queryKey: ["/api/checkin/status"],
  });

  const handleCheckin = async () => {
    try {
      const API = (await import("../api")).default;
      await API.post("/checkin");

      toast({
        title: "✅ Success",
        description: "Checked in successfully! +1 XNRT",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/checkin/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.response?.data?.error || "Failed to check in",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">🚀 Welcome to XNRT Dashboard</h1>
        <Button
          onClick={logout}
          variant="outline"
          className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>

      {/* Wallet */}
      <Card className="glass-card card-hover">
        <CardHeader>
          <CardTitle>💰 Wallet Balance</CardTitle>
          <CardDescription>Current XNRT in your account</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              {/* Assuming Wallet icon component is available */}
              {/* <Wallet className="h-8 w-8 text-white" /> */}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Balance</p>
              <p className="text-2xl font-bold gradient-text">
                {wallet ? `${wallet.balance} XNRT` : "Loading..."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Check-in */}
      <Card className="glass-card card-hover">
        <CardHeader>
          <CardTitle>📅 Daily Check-In</CardTitle>
          <CardDescription>Earn 1 XNRT daily</CardDescription>
        </CardHeader>
        <CardContent>
          {checkinStatus?.checkedInToday ? (
            <p className="text-green-600">✓ Checked in today</p>
          ) : (
            <Button onClick={handleCheckin}>
              ✅ Check In Now (Earn 1 XNRT)
            </Button>
          )}
        </CardContent>
      </Card>

      {/* ROI Chart */}
      <StakingRoiChart />

      {/* Quick Links */}
      <Card className="glass-card card-hover">
        <CardHeader>
          <CardTitle>📊 Quick Links</CardTitle>
          <CardDescription>Navigate easily</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-1">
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
        </CardContent>
      </Card>
    </div>
  );
}