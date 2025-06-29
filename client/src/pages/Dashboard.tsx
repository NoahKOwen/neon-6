import React, { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useSoundContext } from "../hooks/useSoundContext";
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
  ArrowRight,
  Flame,
  DollarSign,
  Volume2
} from "lucide-react";
import api from "../api";
import { ReferralEarnings } from "../components/ReferralEarnings";
import LoyaltyCard from "../components/LoyaltyCard";
import OnboardingCard from "../components/OnboardingCard";
import RewardAuditPanel from "../components/RewardAuditPanel";

interface UserStats {
  totalBalance: number;
  activeStakes: number;
  totalStaked: number;
  totalEarnings: number;
  referralCount: number;
  earningsBreakdown: {
    referralEarnings: number;
    taskEarnings: number;
    miningEarnings: number;
    achievementEarnings: number;
  };
}

function Dashboard() {
  const { userInfo, userProfile, isLoading } = useAuth();
  const { playSound } = useSoundContext();
  const [showBalance, setShowBalance] = useState(true);
  const navigate = useNavigate();

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["userStats"],
    queryFn: async () => {
      const response = await api.get("/user/stats");
      return response.data.data;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100/80 dark:from-slate-950 dark:via-slate-900/90 dark:to-indigo-950/60 p-6 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 bg-grid-slate-200/60 dark:bg-grid-slate-800/60 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Quick Access */}
        {(userProfile?.role === "admin" || userInfo?.role === "admin") && (
          <div className="flex justify-end mb-4">
            <Link 
              to="/admin"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-semibold"
            >
              <Shield className="w-5 h-5" />
              Admin Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Debug Info - Remove this after testing */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed top-0 left-0 bg-black text-white p-2 text-xs z-50">
            UserProfile: {JSON.stringify(userProfile)}
            <br />
            UserInfo: {JSON.stringify(userInfo)}
          </div>
        )}

        {/* Header */}
        <div className="text-center space-y-8 relative">
          {/* Floating particles background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/4 w-2 h-2 bg-blue-400/30 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
            <div className="absolute top-1/4 right-1/3 w-1 h-1 bg-purple-400/40 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-pink-400/35 rounded-full animate-bounce" style={{animationDelay: '1s'}}></div>
          </div>

          <div className="relative">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-full border border-white/30 backdrop-blur-sm shadow-lg">
              <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
              <span className="text-base font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                XNRT Platform
              </span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-tight">
              Welcome back, {userInfo?.email?.split("@")[0]}!
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
          </div>

          <p className="text-gray-600 dark:text-gray-300 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-light">
            Track your XNRT portfolio and explore staking opportunities with our
            <span className="font-semibold text-blue-600"> advanced platform</span>
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Total Balance */}
          <Card className="relative border-0 shadow-2xl bg-gradient-to-br from-blue-50/80 via-white to-blue-50/50 dark:from-blue-950/50 dark:via-slate-900 dark:to-blue-950/30 backdrop-blur-xl hover:shadow-3xl transition-all duration-500 group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5 group-hover:from-blue-500/10 group-hover:to-cyan-500/10 transition-all duration-500"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-400/20 to-transparent rounded-bl-full"></div>

            <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                Total Balance
              </CardTitle>
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBalance(!showBalance)}
                  className="h-8 w-8 p-0 hover:bg-blue-500/10 rounded-full transition-all duration-300"
                >
                  {showBalance ? (
                    <Eye className="h-4 w-4 text-gray-600" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-gray-600" />
                  )}
                </Button>
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg group-hover:shadow-blue-500/25 transition-all duration-300">
                  <Coins className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent group-hover:from-blue-700 group-hover:to-cyan-700 transition-all duration-300 mb-3">
                {showBalance
                  ? `${stats?.totalBalance?.toLocaleString() || 0} XNRT`
                  : "••••••"}
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200/50 shadow-sm hover:shadow-md transition-all duration-300 px-3 py-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.5%
                </Badge>
                <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  from last month
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Active Stakes */}
          <Card className="relative border-0 shadow-2xl bg-gradient-to-br from-green-50/80 via-white to-emerald-50/50 dark:from-green-950/50 dark:via-slate-900 dark:to-emerald-950/30 backdrop-blur-xl hover:shadow-3xl transition-all duration-500 group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-emerald-500/5 group-hover:from-green-500/10 group-hover:to-emerald-500/10 transition-all duration-500"></div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-green-400/20 to-transparent rounded-bl-full"></div>

            <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                Active Stakes
              </CardTitle>
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-lg group-hover:shadow-green-500/25 transition-all duration-300">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent group-hover:from-green-700 group-hover:to-emerald-700 transition-all duration-300 mb-3">
                {stats?.activeStakes || 0}
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border-yellow-200/50 shadow-sm hover:shadow-md transition-all duration-300 px-3 py-1">
                  <Zap className="h-3 w-3 mr-1" />
                  Multi-tier
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Total Earnings */}
          <Card className="relative border-0 shadow-2xl bg-gradient-to-br from-yellow-50/80 via-white to-orange-50/50 dark:from-yellow-950/50 dark:via-slate-900 dark:to-orange-950/30 backdrop-blur-xl hover:shadow-3xl transition-all duration-500 group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-transparent to-orange-500/5 group-hover:from-yellow-500/10 group-hover:to-orange-500/10 transition-all duration-500"></div>
            <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-yellow-400/20 to-transparent rounded-bl-full"></div>

            <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                Total Earnings
              </CardTitle>
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl shadow-lg group-hover:shadow-yellow-500/25 transition-all duration-300">
                <Award className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent group-hover:from-yellow-700 group-hover:to-orange-700 transition-all duration-300 mb-3">
                {showBalance
                  ? `${stats?.totalEarnings?.toLocaleString() || 0} XNRT`
                  : "••••••"}
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200/50 shadow-sm hover:shadow-md transition-all duration-300 px-3 py-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  ROI Active
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Referrals */}
          <Card className="relative border-0 shadow-2xl bg-gradient-to-br from-purple-50/80 via-white to-pink-50/50 dark:from-purple-950/50 dark:via-slate-900 dark:to-pink-950/30 backdrop-blur-xl hover:shadow-3xl transition-all duration-500 group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-500"></div>
            <div className="absolute top-0 right-0 w-26 h-26 bg-gradient-to-bl from-purple-400/20 to-transparent rounded-bl-full"></div>

            <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
                Referrals
              </CardTitle>
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                <Users className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent group-hover:from-purple-700 group-hover:to-pink-700 transition-all duration-300 mb-3">
                {stats?.referralCount || 0}
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-300 px-3 py-1">
                  <Shield className="h-3 w-3 mr-1" />
                  Network
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Wallet Management */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-cyan-50 via-cyan-100 to-blue-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-cyan-900 text-xl">
                <div className="p-2 bg-cyan-500/20 rounded-xl group-hover:bg-cyan-500/30 transition-colors animate-float">
                  <Shield className="h-6 w-6" />
                </div>
                XNRT Wallet
              </CardTitle>
              <CardDescription className="text-cyan-700 text-base">
                Deposit USDT, withdraw XNRT, and manage your crypto wallet with BEP-20 network support
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/wallet">
                <Button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  Manage Wallet
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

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
                Achievements
              </CardTitle>
              <CardDescription className="text-purple-700 text-base">
                Track achievements, view progress badges, and monitor your staking milestones
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/staking-dashboard">
                <Button 
                  onClick={() => playSound('achievement')}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
                >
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
                <Button 
                  onClick={() => playSound('click')}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  View Analytics
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Streak Counter */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-orange-900 text-xl">
                <div className="p-2 bg-orange-500/20 rounded-xl group-hover:bg-orange-500/30 transition-colors animate-float">
                  <Flame className="h-6 w-6" />
                </div>
                Streak Counter
              </CardTitle>
              <CardDescription className="text-orange-700 text-base">
                Track your daily engagement streaks and earn milestone rewards for consistent activity
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/streaks">
                <Button className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  View Streaks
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

          {/* Task Module */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-50 via-indigo-100 to-blue-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-indigo-900 text-xl">
                <div className="p-2 bg-indigo-500/20 rounded-xl group-hover:bg-indigo-500/30 transition-colors animate-float">
                  <Sparkles className="h-6 w-6" />
                </div>
                Complete Tasks
              </CardTitle>
              <CardDescription className="text-indigo-700 text-base">
                Complete social media tasks and earn XNRT tokens. Simple one-click submissions with admin approval
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/tasks">
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  View Available Tasks
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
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

          {/* Loan Module */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-50 via-emerald-100 to-green-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-emerald-900 text-xl">
                <div className="p-2 bg-emerald-500/20 rounded-xl group-hover:bg-emerald-500/30 transition-colors animate-float">
                  <Coins className="h-6 w-6" />
                </div>
                Get Instant Loan
              </CardTitle>
              <CardDescription className="text-emerald-700 text-base">
                Get instant loans based on your loyalty score. 5% interest, 30-day terms, up to 5000 XNRT
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/loan">
                <Button className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300">
                  Apply for Loan
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Loyalty System */}
          <LoyaltyCard />

          {/* Onboarding Tutorial */}
          <OnboardingCard />

          {/* Micro-Interactions Demo */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-purple-900 text-xl">
                <div className="p-2 bg-purple-500/20 rounded-xl group-hover:bg-purple-500/30 transition-colors animate-float">
                  <Sparkles className="h-6 w-6" />
                </div>
                Design System
              </CardTitle>
              <CardDescription className="text-purple-700 text-base">
                Explore our comprehensive micro-interaction design system with animations, tooltips, and UI feedback
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/micro-interactions-demo">
                <Button 
                  onClick={() => playSound('click')}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  View Demo
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Sound Effects Demo */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-indigo-900 text-xl">
                <div className="p-2 bg-indigo-500/20 rounded-xl group-hover:bg-indigo-500/30 transition-colors animate-float">
                  <Volume2 className="h-6 w-6" />
                </div>
                Sound Effects
              </CardTitle>
              <CardDescription className="text-indigo-700 text-base">
                Experience gamification sound effects system with contextual audio feedback for all user interactions
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link to="/sound-effects-demo">
                <Button 
                  onClick={() => playSound('notification')}
                  className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Test Sounds
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Reward System Audit Section */}
        <div className="mt-8">
          <RewardAuditPanel />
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