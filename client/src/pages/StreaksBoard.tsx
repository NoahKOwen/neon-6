import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Flame, Trophy, Calendar, Target, Zap, Star, Award, TrendingUp } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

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
  id: number;
  email: string;
  currentStreak: number;
  totalActivities: number;
  rank: number;
}

const StreaksBoard: React.FC = () => {
  const [selectedActivityType, setSelectedActivityType] = useState('login');
  const queryClient = useQueryClient();

  // Fetch user streaks
  const { data: userStreaks = [], isLoading: streaksLoading } = useQuery<UserStreak[]>({
    queryKey: ['/api/streaks/user'],
  });

  // Fetch milestones
  const { data: milestones = [], isLoading: milestonesLoading } = useQuery<StreakMilestone[]>({
    queryKey: ['/api/streaks/milestones'],
  });

  // Fetch leaderboard
  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['/api/streaks/leaderboard'],
  });

  // Record activity mutation
  const recordActivityMutation = useMutation({
    mutationFn: async (activityType: string) => {
      const response = await fetch('/api/streaks/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ activityType }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to record activity');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/streaks/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/streaks/leaderboard'] });
      
      toast({
        title: "Activity Recorded!",
        description: `+${data.data.totalPoints} points earned. Current streak: ${data.data.currentStreak} days`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record activity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'login': return <Calendar className="h-5 w-5" />;
      case 'task_completion': return <Target className="h-5 w-5" />;
      case 'mining_session': return <Zap className="h-5 w-5" />;
      case 'daily_checkin': return <Star className="h-5 w-5" />;
      case 'stake_created': return <TrendingUp className="h-5 w-5" />;
      default: return <Flame className="h-5 w-5" />;
    }
  };

  const getActivityDisplayName = (activityType: string) => {
    switch (activityType) {
      case 'login': return 'Daily Login';
      case 'task_completion': return 'Task Completion';
      case 'mining_session': return 'Mining Session';
      case 'daily_checkin': return 'Daily Check-in';
      case 'stake_created': return 'Stake Creation';
      default: return activityType;
    }
  };

  const getNextMilestone = (activityType: string, currentStreak: number) => {
    const typeMilestones = milestones
      .filter(m => m.streakType === activityType && m.dayCount > currentStreak)
      .sort((a, b) => a.dayCount - b.dayCount);
    
    return typeMilestones[0] || null;
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 100) return 'text-purple-500';
    if (streak >= 30) return 'text-orange-500';
    if (streak >= 7) return 'text-blue-500';
    if (streak >= 3) return 'text-green-500';
    return 'text-gray-500';
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  if (streaksLoading || milestonesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="animate-pulse">
            <div className="h-32 bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl mb-8 shadow-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl shadow-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }</old_str>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/20 to-red-600/20 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold flex items-center gap-3 mb-3">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm animate-pulse">
                <Flame className="h-10 w-10" />
              </div>
              Streak Counter
            </h1>
            <p className="text-white/90 text-lg md:text-xl font-medium">
              🔥 Track your daily activities and build impressive streaks to earn rewards
            </p>
          </div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
        </div></div_str>

      <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm shadow-lg rounded-2xl p-2 border-0">
            <TabsTrigger 
              value="overview" 
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              📊 Overview
            </TabsTrigger>
            <TabsTrigger 
              value="milestones" 
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              🏆 Milestones
            </TabsTrigger>
            <TabsTrigger 
              value="leaderboard" 
              className="rounded-xl font-semibold text-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              👑 Leaderboard
            </TabsTrigger>
          </TabsList></old_str>

        <TabsContent value="overview" className="space-y-6">
          {/* Current Streaks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {userStreaks.map((streak) => {
              const nextMilestone = getNextMilestone(streak.activityType, streak.currentStreak);
              const progress = nextMilestone ? calculateProgress(streak.currentStreak, nextMilestone.dayCount) : 100;

              return (
                <Card key={streak.id} className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] rounded-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-red-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-xl transition-colors duration-300 ${streak.isActive ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                          {getActivityIcon(streak.activityType)}
                        </div>
                        <CardTitle className="text-lg font-bold text-gray-800">
                          {getActivityDisplayName(streak.activityType)}
                        </CardTitle>
                      </div>
                      <Badge 
                        variant={streak.isActive ? "default" : "secondary"}
                        className={streak.isActive ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-md" : ""}
                      >
                        {streak.isActive ? "🔥 Active" : "💤 Inactive"}
                      </Badge>
                    </div>
                  </CardHeader></old_str>
                  <CardContent className="space-y-6 relative z-10">
                    {/* Current Streak */}
                    <div className="text-center p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-inner">
                      <div className={`text-5xl font-bold mb-2 bg-gradient-to-r bg-clip-text text-transparent ${
                        streak.currentStreak >= 100 ? 'from-purple-500 to-pink-500' :
                        streak.currentStreak >= 30 ? 'from-orange-500 to-red-500' :
                        streak.currentStreak >= 7 ? 'from-blue-500 to-cyan-500' :
                        streak.currentStreak >= 3 ? 'from-green-500 to-emerald-500' :
                        'from-gray-500 to-gray-600'
                      }`}>
                        {streak.currentStreak}
                      </div>
                      <div className="text-sm font-medium text-gray-600">🔥 Current Streak</div>
                    </div>

                    {/* Progress to Next Milestone */}
                    {nextMilestone && (
                      <div className="space-y-3 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                        <div className="flex justify-between text-sm font-medium">
                          <span className="text-gray-700">🎯 Next: {nextMilestone.dayCount} days</span>
                          <span className="text-orange-600 font-bold">{nextMilestone.rewardAmount} XNRT</span>
                        </div>
                        <Progress 
                          value={progress} 
                          className="h-3 bg-orange-100" 
                        />
                        <div className="text-xs text-center text-gray-600 font-medium">
                          ⚡ {nextMilestone.dayCount - streak.currentStreak} days to go
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">{streak.longestStreak}</div>
                        <div className="text-xs font-medium text-blue-700">🏆 Best Streak</div>
                      </div>
                      <div className="text-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100">
                        <div className="text-2xl font-bold text-green-600">{streak.totalActivities}</div>
                        <div className="text-xs font-medium text-green-700">📈 Total</div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                      onClick={() => recordActivityMutation.mutate(streak.activityType)}
                      disabled={recordActivityMutation.isPending}
                    >
                      {recordActivityMutation.isPending ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          Recording...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          Record Activity
                        </div>
                      )}
                    </Button>
                  </CardContent></old_str>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Zap className="h-6 w-6" />
                </div>
                ⚡ Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {['login', 'task_completion', 'mining_session', 'daily_checkin', 'stake_created'].map((activity) => (
                  <Button
                    key={activity}
                    variant="outline"
                    className="h-16 flex flex-col items-center gap-2 border-2 border-gray-200 hover:border-orange-300 hover:bg-gradient-to-r hover:from-orange-50 hover:to-red-50 transition-all duration-300 rounded-xl group"
                    onClick={() => recordActivityMutation.mutate(activity)}
                    disabled={recordActivityMutation.isPending}
                  >
                    <div className="text-orange-500 group-hover:text-orange-600 transition-colors">
                      {getActivityIcon(activity)}
                    </div>
                    <span className="text-xs font-medium text-gray-700 group-hover:text-gray-900">
                      {getActivityDisplayName(activity)}
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card></old_str>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-6">
          <div className="space-y-4">
            {/* Activity Type Filter */}
            <div className="flex flex-wrap gap-2">
              {['login', 'task_completion', 'mining_session', 'daily_checkin', 'stake_created'].map((activity) => (
                <Button
                  key={activity}
                  variant={selectedActivityType === activity ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedActivityType(activity)}
                >
                  {getActivityDisplayName(activity)}
                </Button>
              ))}
            </div>

            {/* Milestones Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {milestones
                .filter(m => m.streakType === selectedActivityType)
                .sort((a, b) => a.dayCount - b.dayCount)
                .map((milestone) => {
                  const userStreak = userStreaks.find(s => s.activityType === milestone.streakType);
                  const isCompleted = userStreak && userStreak.currentStreak >= milestone.dayCount;
                  const progress = userStreak ? calculateProgress(userStreak.currentStreak, milestone.dayCount) : 0;

                  return (
                    <Card key={milestone.id} className={`group relative overflow-hidden transition-all duration-500 hover:scale-[1.02] rounded-2xl border-0 shadow-lg hover:shadow-xl ${
                      isCompleted 
                        ? 'bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 shadow-green-200/50' 
                        : 'bg-white/80 backdrop-blur-sm'
                    }`}>
                      {isCompleted && (
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10"></div>
                      )}
                      <CardHeader className="pb-4 relative z-10">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xl flex items-center gap-3 font-bold">
                            <div className={`p-3 rounded-xl transition-all duration-300 ${
                              isCompleted 
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white animate-pulse' 
                                : 'bg-gray-100 text-gray-400 group-hover:bg-orange-100 group-hover:text-orange-500'
                            }`}>
                              <Trophy className="h-6 w-6" />
                            </div>
                            <span className={isCompleted ? 'text-green-700' : 'text-gray-700'}>
                              {milestone.dayCount} Days
                            </span>
                          </CardTitle>
                          {isCompleted && (
                            <div className="animate-bounce">
                              <Award className="h-6 w-6 text-green-600" />
                            </div>
                          )}
                        </div>
                      </CardHeader></old_str>
                      <CardContent className="space-y-4 relative z-10">
                        <p className={`text-sm font-medium ${isCompleted ? 'text-green-700' : 'text-gray-600'}`}>
                          {milestone.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">🎁 Reward:</span>
                          <Badge className={`font-bold ${
                            isCompleted 
                              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                              : 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                          }`}>
                            {milestone.rewardAmount} {milestone.rewardType}
                          </Badge>
                        </div>

                        {!isCompleted && userStreak && (
                          <div className="space-y-2 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl">
                            <Progress 
                              value={progress} 
                              className="h-3 bg-orange-100"
                            />
                            <div className="text-xs text-center font-medium text-gray-600">
                              {userStreak.currentStreak}/{milestone.dayCount} days completed
                            </div>
                          </div>
                        )}

                        {isCompleted && (
                          <div className="text-center p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                            <Badge className="bg-white text-green-600 font-bold text-sm px-4 py-2">
                              ✅ Completed!
                            </Badge>
                          </div>
                        )}
                      </CardContent></old_str>
                    </Card>
                  );
                })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white">
              <CardTitle className="flex items-center gap-3 text-2xl">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Trophy className="h-8 w-8" />
                </div>
                👑 Streak Leaders
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6"></old_str>
              {leaderboardLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="animate-pulse flex space-x-4">
                      <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {leaderboard.map((entry, index) => (
                    <div key={entry.id} className="group flex items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-white to-gray-50 border border-gray-100 hover:shadow-lg transition-all duration-300 hover:scale-[1.01]">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-lg transition-transform duration-300 group-hover:scale-110 ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white' :
                          index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500 text-white' :
                          index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600 text-white' :
                          'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-600'
                        }`}>
                          {index < 3 ? (
                            <span>{index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</span>
                          ) : (
                            <span>{index + 1}</span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-gray-800 text-lg">{entry.email}</div>
                          <div className="text-sm text-gray-500 font-medium">
                            📊 {entry.totalActivities} total activities
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-3xl font-bold mb-1 bg-gradient-to-r bg-clip-text text-transparent ${
                          entry.currentStreak >= 100 ? 'from-purple-500 to-pink-500' :
                          entry.currentStreak >= 30 ? 'from-orange-500 to-red-500' :
                          entry.currentStreak >= 7 ? 'from-blue-500 to-cyan-500' :
                          entry.currentStreak >= 3 ? 'from-green-500 to-emerald-500' :
                          'from-gray-500 to-gray-600'
                        }`}>
                          {entry.currentStreak}
                        </div>
                        <div className="text-xs text-gray-500 font-medium">🔥 days</div>
                      </div>
                    </div>
                  ))}
                </div></old_str>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );</old_str>
};

export default StreaksBoard;