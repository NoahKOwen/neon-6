import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Star, TrendingUp, Calendar, Gift, Zap, ChevronRight } from "lucide-react";
import api from "../api";

interface LoyaltyData {
  loyalty: {
    id: number;
    userId: number;
    xp: number;
    level: number;
    totalScore: number;
    lastUpdated: string;
  };
  xpBreakdown: {
    deposit: number;
    task: number;
    staking: number;
    referral: number;
    dailyLogin: number;
  };
  nextLevelXP: number;
  progressToNext: number;
  recentXP: Array<{
    id: number;
    source: string;
    points: number;
    description: string;
    createdAt: string;
  }>;
}

interface LeaderboardEntry {
  rank: number;
  userId: number;
  xp: number;
  level: number;
  displayName: string;
}

export default function LoyaltyBoard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("overview");

  // Fetch user loyalty data
  const { data: loyaltyData, isLoading: loyaltyLoading } = useQuery<{ success: boolean; data: LoyaltyData }>({
    queryKey: ["loyalty"],
    queryFn: async () => {
      const response = await api.get("/loyalty");
      return response.data;
    },
  });

  // Fetch leaderboard
  const { data: leaderboardData, isLoading: leaderboardLoading } = useQuery<{ success: boolean; data: LeaderboardEntry[] }>({
    queryKey: ["loyalty-leaderboard"],
    queryFn: async () => {
      const response = await api.get("/loyalty/leaderboard");
      return response.data;
    },
  });

  // Daily check-in mutation
  const dailyCheckinMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post("/loyalty/daily-checkin");
      return response.data;
    },
    onSuccess: (data: any) => {
      if (data.success) {
        toast({
          title: "Daily Check-in Complete!",
          description: `You earned ${data.data.xpGained} XP!`,
        });
        queryClient.invalidateQueries({ queryKey: ["loyalty"] });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Check-in Failed",
        description: error.response?.data?.message || "Already checked in today",
        variant: "destructive",
      });
    },
  });

  if (loyaltyLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const loyalty = loyaltyData?.data;
  const leaderboard = leaderboardData?.data || [];

  if (!loyalty) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-gray-600">Failed to load loyalty data</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "deposit": return <Gift className="h-4 w-4" />;
      case "task": return <Star className="h-4 w-4" />;
      case "staking": return <TrendingUp className="h-4 w-4" />;
      case "referral": return <Trophy className="h-4 w-4" />;
      case "daily-login": return <Calendar className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case "deposit": return "bg-gradient-to-br from-green-400 to-green-600 text-white";
      case "task": return "bg-gradient-to-br from-blue-400 to-blue-600 text-white";
      case "staking": return "bg-gradient-to-br from-purple-400 to-purple-600 text-white";
      case "referral": return "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white";
      case "dailyLogin": return "bg-gradient-to-br from-orange-400 to-orange-600 text-white";
      case "daily-login": return "bg-gradient-to-br from-orange-400 to-orange-600 text-white";
      default: return "bg-gradient-to-br from-gray-400 to-gray-600 text-white";
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Loyalty Dashboard</h1>
          <p className="text-gray-600">Track your XP, level, and rewards progress</p>
        </div>
        <Button
          onClick={() => dailyCheckinMutation.mutate()}
          disabled={dailyCheckinMutation.isPending}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        >
          <Calendar className="h-4 w-4 mr-2" />
          {dailyCheckinMutation.isPending ? "Checking in..." : "Daily Check-in (+5 XP)"}
        </Button>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100">Level</p>
                <p className="text-3xl font-bold">{loyalty.loyalty.level}</p>
              </div>
              <Trophy className="h-12 w-12 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-teal-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100">Total XP</p>
                <p className="text-3xl font-bold">{loyalty.loyalty.xp.toLocaleString()}</p>
              </div>
              <Star className="h-12 w-12 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-500 to-red-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100">Next Level</p>
                <p className="text-3xl font-bold">{loyalty.nextLevelXP.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-orange-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100">Progress</p>
                <p className="text-3xl font-bold">{loyalty.progressToNext}%</p>
              </div>
              <Zap className="h-12 w-12 text-purple-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Level Progress</CardTitle>
          <CardDescription>
            Level {loyalty.loyalty.level} → Level {loyalty.loyalty.level + 1}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{loyalty.loyalty.xp.toLocaleString()} XP</span>
              <span>{loyalty.nextLevelXP.toLocaleString()} XP</span>
            </div>
            <Progress value={loyalty.progressToNext} className="h-3" />
            <p className="text-sm text-gray-600 text-center">
              {Math.max(0, loyalty.nextLevelXP - loyalty.loyalty.xp).toLocaleString()} XP needed for next level
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">XP Breakdown</TabsTrigger>
          <TabsTrigger value="history">Recent Activity</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>XP Sources Breakdown</CardTitle>
              <CardDescription>See how you've earned your XP points</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {Object.entries(loyalty.xpBreakdown).map(([source, xp]) => (
                  <div key={source} className="flex flex-col items-center space-y-3 p-6 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:shadow-lg transition-all duration-300">
                    <div className={`p-3 rounded-full ${getSourceColor(source)} shadow-md`}>
                      {getSourceIcon(source)}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-600 capitalize mb-1">{source.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-2xl font-bold text-gray-900">{xp} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent XP Activity</CardTitle>
              <CardDescription>Your latest XP gains and activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loyalty.recentXP.length > 0 ? (
                  loyalty.recentXP.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl bg-gradient-to-r from-white to-gray-50 hover:shadow-md transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${getSourceColor(log.source)} shadow-sm`}>
                          {getSourceIcon(log.source)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{log.description}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(log.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-lg font-bold bg-gradient-to-r from-purple-500 to-blue-600 text-white">
                        +{log.points} XP
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recent XP activity</p>
                    <p className="text-sm">Start completing tasks and activities to earn XP!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Loyalty Leaderboard</CardTitle>
              <CardDescription>See how you rank against other users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {leaderboardLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-16 bg-gray-200 rounded"></div>
                      ))}
                    </div>
                  </div>
                ) : leaderboard.length > 0 ? (
                  leaderboard.map((entry, index) => (
                    <div
                      key={entry.userId}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-500 text-white' :
                          'bg-gray-200 text-gray-700'
                        }`}>
                          {entry.rank}
                        </div>
                        <div>
                          <p className="font-medium">{entry.displayName}</p>
                          <p className="text-sm text-gray-600">Level {entry.level}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{entry.xp.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">XP</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No leaderboard data available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}