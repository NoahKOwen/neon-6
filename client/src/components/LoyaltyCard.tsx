import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, TrendingUp, ChevronRight, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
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

export default function LoyaltyCard() {
  const navigate = useNavigate();

  // Fetch user loyalty data
  const { data: loyaltyData, isLoading } = useQuery<{ success: boolean; data: LoyaltyData }>({
    queryKey: ["loyalty"],
    queryFn: async () => {
      const response = await api.get("/loyalty");
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const loyalty = loyaltyData?.data;

  if (!loyalty) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="h-5 w-5 mr-2 text-yellow-500" />
            Loyalty System
          </CardTitle>
          <CardDescription>Track your XP and level progress</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">Unable to load loyalty data</p>
        </CardContent>
      </Card>
    );
  }

  const totalXP = Object.values(loyalty.xpBreakdown).reduce((sum, xp) => sum + xp, 0);

  return (
    <Card className="h-full bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 hover:from-purple-100 hover:to-blue-100 transition-all duration-300 cursor-pointer" onClick={() => navigate("/loyalty")}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-600 text-white mr-3">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold">Loyalty Level {loyalty.loyalty.level}</span>
              <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-800">
                {loyalty.loyalty.xp.toLocaleString()} XP
              </Badge>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400" />
        </CardTitle>
        <CardDescription>
          {Math.max(0, loyalty.nextLevelXP - loyalty.loyalty.xp).toLocaleString()} XP to next level
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Level Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Level Progress</span>
            <span className="text-purple-600 font-bold">{loyalty.progressToNext}%</span>
          </div>
          <Progress 
            value={loyalty.progressToNext} 
            className="h-3 bg-purple-100"
          />
        </div>

        {/* XP Sources Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-2 p-2 rounded-lg bg-white/50">
            <div className="p-1.5 rounded-full bg-green-100">
              <Star className="h-3 w-3 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Tasks</p>
              <p className="font-bold text-sm">{loyalty.xpBreakdown.task} XP</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 p-2 rounded-lg bg-white/50">
            <div className="p-1.5 rounded-full bg-blue-100">
              <TrendingUp className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Staking</p>
              <p className="font-bold text-sm">{loyalty.xpBreakdown.staking} XP</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 p-2 rounded-lg bg-white/50">
            <div className="p-1.5 rounded-full bg-yellow-100">
              <Trophy className="h-3 w-3 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Referrals</p>
              <p className="font-bold text-sm">{loyalty.xpBreakdown.referral} XP</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 p-2 rounded-lg bg-white/50">
            <div className="p-1.5 rounded-full bg-purple-100">
              <Zap className="h-3 w-3 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Daily</p>
              <p className="font-bold text-sm">{loyalty.xpBreakdown.dailyLogin} XP</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        {loyalty.recentXP.length > 0 && (
          <div className="pt-2 border-t border-purple-200">
            <p className="text-xs text-gray-600 mb-2">Recent Activity</p>
            <div className="space-y-1">
              {loyalty.recentXP.slice(0, 2).map((log) => (
                <div key={log.id} className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 truncate">{log.description}</span>
                  <Badge variant="secondary" className="text-xs bg-gradient-to-r from-purple-500 to-blue-600 text-white">+{log.points} XP</Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full border-purple-200 hover:bg-purple-50 text-purple-700"
          onClick={(e) => {
            e.stopPropagation();
            navigate("/loyalty");
          }}
        >
          View Full Dashboard
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </CardContent>
    </Card>
  );
}