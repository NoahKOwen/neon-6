import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Flame, Trophy, Calendar, Target, Zap, Star, Award, TrendingUp } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import api from '../api';

interface UserStreak {
  id: number;
  activityType: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  streakStartDate: string | null;
  isActive: boolean;
  totalActivities: number;
}

interface StreakMilestone {
  id: number;
  streakType: string;
  dayCount: number;
  rewardType: string;
  rewardAmount: string | null;
  description: string;
  isActive: boolean;
}

interface LeaderboardEntry {
  userId: number;
  username: string;
  displayName: string;
  totalStreaks: number;
  longestStreak: number;
  activityType: string;
}

const StreaksBoard = () => {
  const [selectedActivityType, setSelectedActivityType] = useState<string>('all');
  const queryClient = useQueryClient();

  // Fetch user streaks
  const { data: userStreaks, isLoading: streaksLoading } = useQuery<UserStreak[]>({
    queryKey: ['streaks', 'user'],
    queryFn: async () => {
      const response = await api.get('/streaks/user');
      return response.data?.data || [];
    },
  });

  // Fetch milestones
  const { data: milestones, isLoading: milestonesLoading } = useQuery<StreakMilestone[]>({
    queryKey: ['streaks', 'milestones'],
    queryFn: async () => {
      const response = await api.get('/streaks/milestones');
      return response.data?.data || [];
    },
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['streaks', 'leaderboard'],
    queryFn: async () => {
      const response = await api.get('/streaks/leaderboard');
      return response.data?.data || [];
    },
  });

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'login': return <Calendar className="h-5 w-5" />;
      case 'task': return <Target className="h-5 w-5" />;
      case 'mining': return <Zap className="h-5 w-5" />;
      case 'checkin': return <Star className="h-5 w-5" />;
      case 'staking': return <TrendingUp className="h-5 w-5" />;
      default: return <Flame className="h-5 w-5" />;
    }
  };

  const getActivityDisplayName = (activityType: string) => {
    switch (activityType) {
      case 'login': return 'Daily Login';
      case 'task': return 'Task Completion';
      case 'mining': return 'Mining Sessions';
      case 'checkin': return 'Daily Check-in';
      case 'staking': return 'Staking Activity';
      default: return activityType;
    }
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getStreakBadgeColor = (streak: number) => {
    if (streak >= 30) return 'bg-gradient-to-r from-purple-500 to-pink-500';
    if (streak >= 14) return 'bg-gradient-to-r from-blue-500 to-cyan-500';
    if (streak >= 7) return 'bg-gradient-to-r from-green-500 to-emerald-500';
    if (streak >= 3) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    return 'bg-gradient-to-r from-gray-400 to-gray-500';
  };

  if (streaksLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-32 bg-gray-200 rounded-3xl"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-8 text-white shadow-2xl">
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Flame className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">Streak Counter</h1>
                <p className="text-xl text-white/90">
                  Track your consistency and earn milestone rewards
                </p>
              </div>
            </div>
          </div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
        </div>

        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm shadow-lg rounded-2xl p-2 border-0">
            <TabsTrigger 
              value="overview" 
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="milestones"
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              Milestones
            </TabsTrigger>
            <TabsTrigger 
              value="leaderboard"
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              Leaderboard
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userStreaks?.map((streak) => (
                <Card key={streak.id} className="relative overflow-hidden border-0 shadow-xl bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl text-white ${getStreakBadgeColor(streak.currentStreak)}`}>
                          {getActivityIcon(streak.activityType)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{getActivityDisplayName(streak.activityType)}</h3>
                          <p className="text-sm text-gray-600">
                            {streak.isActive ? 'Active Streak' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        variant={streak.isActive ? "default" : "secondary"}
                        className={streak.isActive ? "bg-green-500 hover:bg-green-600" : ""}
                      >
                        {streak.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl">
                        <div className="text-2xl font-bold text-orange-600">{streak.currentStreak}</div>
                        <div className="text-xs text-gray-600">Current Streak</div>
                      </div>
                      <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                        <div className="text-2xl font-bold text-blue-600">{streak.longestStreak}</div>
                        <div className="text-xs text-gray-600">Best Streak</div>
                      </div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                      <div className="text-xl font-bold text-purple-600">{streak.totalActivities}</div>
                      <div className="text-xs text-gray-600">Total Activities</div>
                    </div>
                    {streak.lastActivityDate && (
                      <div className="text-xs text-gray-500 text-center">
                        Last activity: {new Date(streak.lastActivityDate).toLocaleDateString()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Milestones Tab */}
          <TabsContent value="milestones" className="space-y-6">
            <div className="flex gap-3 mb-6 flex-wrap">
              <Button
                variant={selectedActivityType === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedActivityType('all')}
                className="rounded-xl"
              >
                All Activities
              </Button>
              {['login', 'task', 'mining', 'checkin', 'staking'].map((type) => (
                <Button
                  key={type}
                  variant={selectedActivityType === type ? 'default' : 'outline'}
                  onClick={() => setSelectedActivityType(type)}
                  className="rounded-xl"
                >
                  {getActivityDisplayName(type)}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {milestones
                ?.filter(m => selectedActivityType === 'all' || m.streakType === selectedActivityType)
                .sort((a, b) => a.dayCount - b.dayCount)
                .map((milestone) => {
                  const userStreak = userStreaks?.find(s => s.activityType === milestone.streakType);
                  const progress = calculateProgress(userStreak?.currentStreak || 0, milestone.dayCount);
                  const isCompleted = (userStreak?.currentStreak || 0) >= milestone.dayCount;

                  return (
                    <Card key={milestone.id} className={`relative overflow-hidden border-0 shadow-xl transition-all duration-300 hover:scale-[1.02] ${
                      isCompleted 
                        ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' 
                        : 'bg-white/80 backdrop-blur-sm'
                    }`}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl text-white ${
                              isCompleted 
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                                : 'bg-gradient-to-r from-gray-400 to-gray-500'
                            }`}>
                              {isCompleted ? <Trophy className="h-5 w-5" /> : getActivityIcon(milestone.streakType)}
                            </div>
                            <div>
                              <h3 className="font-bold">{milestone.dayCount} Day Streak</h3>
                              <p className="text-sm text-gray-600">{getActivityDisplayName(milestone.streakType)}</p>
                            </div>
                          </div>
                          {isCompleted && (
                            <Badge className="bg-green-500 hover:bg-green-600">
                              <Trophy className="h-3 w-3 mr-1" />
                              Completed
                            </Badge>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span className="font-bold">{userStreak?.currentStreak || 0}/{milestone.dayCount} days</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                        <div className="text-sm text-gray-600">{milestone.description}</div>
                        {milestone.rewardAmount && (
                          <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                            <Award className="h-4 w-4 text-yellow-600" />
                            <span className="text-sm font-medium text-gray-700">
                              Reward: {milestone.rewardAmount} {milestone.rewardType}
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Trophy className="h-6 w-6 text-yellow-500" />
                  Streak Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboardLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="animate-pulse flex items-center gap-4 p-4">
                        <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {leaderboard?.map((entry, index) => (
                      <div key={entry.userId} className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white border border-gray-100 hover:shadow-md transition-all duration-200">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                          index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                          index === 2 ? 'bg-gradient-to-r from-amber-600 to-amber-800' :
                          'bg-gradient-to-r from-blue-400 to-blue-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{entry.displayName || entry.username}</div>
                          <div className="text-sm text-gray-600">
                            {getActivityDisplayName(entry.activityType)} • {entry.totalStreaks} total streaks
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg text-orange-600">{entry.longestStreak}</div>
                          <div className="text-xs text-gray-500">days</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default StreaksBoard;