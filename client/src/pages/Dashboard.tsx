import React, { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Coins,
  TrendingUp,
  Users,
  Award,
  ArrowUpRight,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  Shield,
  ArrowRight
} from "lucide-react";
import api from "../api";
import { ReferralEarnings } from "../components/ReferralEarnings";

interface UserStats {
  totalBalance: number;
  activeStakes: number;
  totalEarnings: number;
  referralCount: number;
}

function Dashboard() {
  const { userInfo, userProfile, isLoading } = useAuth();
  const [showBalance, setShowBalance] = useState(true);
  const navigate = useNavigate();

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["userStats"],
    queryFn: async () => {
      const [walletRes, stakingRes] = await Promise.all([
        api.get("/api/wallet"),
        api.get("/api/staking"),
      ]);

      return {
        totalBalance: walletRes.data.xnrtBalance || 0,
        activeStakes: stakingRes.data.length || 0,
        totalEarnings: stakingRes.data.reduce(
          (sum: number, stake: any) => sum + (stake.currentValue || 0),
          0,
        ),
        referralCount: 0,
      };
    },
    enabled: !!userInfo,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen gradient-bg p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              XNRT Platform
            </span>
          </div>
          <h1 className="text-5xl font-bold text-gradient">
            Welcome back, {userInfo?.email?.split("@")[0]}!
          </h1>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Track your XNRT portfolio and explore staking opportunities with our
            advanced platform
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Balance */}
          <Card className="border-0 shadow-xl glass-effect hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Balance
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBalance(!showBalance)}
                  className="h-6 w-6 p-0 hover:bg-primary/10"
                >
                  {showBalance ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </Button>
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Coins className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold group-hover:text-primary transition-colors">
                {showBalance
                  ? `${stats?.totalBalance?.toLocaleString() || 0} XNRT`
                  : "••••••"}
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-700 border-green-200"
                >
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.5%
                </Badge>
                <span className="text-xs text-muted-foreground">
                  from last month
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Active Stakes */}
          <Card className="border-0 shadow-xl glass-effect hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Stakes
              </CardTitle>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold group-hover:text-primary transition-colors">
                {stats?.activeStakes || 0}
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Badge variant="outline" className="text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  Multi-tier
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Total Earnings */}
          <Card className="border-0 shadow-xl glass-effect hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Earnings
              </CardTitle>
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Award className="h-5 w-5 text-yellow-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold group-hover:text-primary transition-colors">
                {showBalance
                  ? `${stats?.totalEarnings?.toLocaleString() || 0} XNRT`
                  : "••••••"}
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-700 border-green-200"
                >
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  ROI Active
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Referrals */}
          <Card className="border-0 shadow-xl glass-effect hover:shadow-2xl transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Referrals
              </CardTitle>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold group-hover:text-primary transition-colors">
                {stats?.referralCount || 0}
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Badge variant="outline" className="text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  Network
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Start Staking */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 via-blue-100 to-purple-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-blue-900 text-xl">
                <div className="p-2 bg-blue-500/20 rounded-xl group-hover:bg-blue-500/30 transition-colors animate-float">
                  <Coins className="h-6 w-6" />
                </div>
                Start Staking
              </CardTitle>
              <CardDescription className="text-blue-700 text-base">
                Stake your XNRT tokens and earn rewards with our flexible
                staking tiers featuring up to 35% ROI
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/stake">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  Explore Staking Options
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Staking Dashboard */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 via-purple-100 to-pink-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-purple-900 text-xl">
                <div className="p-2 bg-purple-500/20 rounded-xl group-hover:bg-purple-500/30 transition-colors animate-float">
                  <Award className="h-6 w-6" />
                </div>
                Staking Dashboard
              </CardTitle>
              <CardDescription className="text-purple-700 text-base">
                Track achievements, view progress badges, and monitor your staking milestones
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/staking-dashboard">
                <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  View Achievements
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Analytics */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 via-green-100 to-emerald-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-green-900 text-xl">
                <div className="p-2 bg-green-500/20 rounded-xl group-hover:bg-green-500/30 transition-colors animate-float">
                  <TrendingUp className="h-6 w-6" />
                </div>
                Portfolio Analytics
              </CardTitle>
              <CardDescription className="text-green-700 text-base">
                Track your performance and view detailed analytics of your
                investments with real-time data
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/analytics">
                <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  View Analytics
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Free Mining */}
          <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200 hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <span className="text-xl">⛏️</span>
                  </div>
                  <h3 className="text-lg font-semibold text-orange-800">Free Mining</h3>
                </div>
                <ArrowRight className="w-5 h-5 text-orange-400" />
              </div>
              <p className="text-orange-700 mb-4">
                Start 3-hour mining sessions to earn XNRT tokens. Watch ads for +50% boost rewards
              </p>
              <Link 
                to="/mining" 
                className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
              >
                Start Mining
                <ArrowRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>

          {/* Earn Rewards */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 via-purple-100 to-pink-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-purple-900 text-xl">
                <div className="p-2 bg-purple-500/20 rounded-xl group-hover:bg-purple-500/30 transition-colors animate-float">
                  <Award className="h-6 w-6" />
                </div>
                Earn Rewards
              </CardTitle>
              <CardDescription className="text-purple-700 text-base">
                Track your achievements and claim rewards for your staking
                milestones and platform activities
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-3">
              <Link to="/rewards">
                <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  View Achievement Rewards
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Referral Earnings Section */}
        <div className="mt-8 space-y-4">
          <ReferralEarnings />
          <div className="flex justify-center">
            <Link to="/referrals">
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                View Full Referral Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;