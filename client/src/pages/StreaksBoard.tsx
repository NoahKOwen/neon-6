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
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Flame className="h-8 w-8 text-orange-500" />
            Streak Counter
          </h1>
          <p className="text-gray-600 mt-1">
            Track your daily activities and build impressive streaks
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Current Streaks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userStreaks.map((streak) => {
              const nextMilestone = getNextMilestone(streak.activityType, streak.currentStreak);
              const progress = nextMilestone ? calculateProgress(streak.currentStreak, nextMilestone.dayCount) : 100;

              return (
                <Card key={streak.id} className="relative overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getActivityIcon(streak.activityType)}
                        <CardTitle className="text-lg">
                          {getActivityDisplayName(streak.activityType)}
                        </CardTitle>
                      </div>
                      <Badge variant={streak.isActive ? "default" : "secondary"}>
                        {streak.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Current Streak */}
                    <div className="text-center">
                      <div className={`text-4xl font-bold ${getStreakColor(streak.currentStreak)}`}>
                        {streak.currentStreak}
                      </div>
                      <div className="text-sm text-gray-500">Current Streak</div>
                    </div>

                    {/* Progress to Next Milestone */}
                    {nextMilestone && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Next: {nextMilestone.dayCount} days</span>
                          <span>{nextMilestone.rewardAmount} XNRT</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="text-xs text-center text-gray-500">
                          {nextMilestone.dayCount - streak.currentStreak} days to go
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold">{streak.longestStreak}</div>
                        <div className="text-gray-500">Best Streak</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold">{streak.totalActivities}</div>
                        <div className="text-gray-500">Total</div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={() => recordActivityMutation.mutate(streak.activityType)}
                      disabled={recordActivityMutation.isPending}
                    >
                      {recordActivityMutation.isPending ? 'Recording...' : 'Record Activity'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {['login', 'task_completion', 'mining_session', 'daily_checkin', 'stake_created'].map((activity) => (
                  <Button
                    key={activity}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => recordActivityMutation.mutate(activity)}
                    disabled={recordActivityMutation.isPending}
                  >
                    {getActivityIcon(activity)}
                    {getActivityDisplayName(activity)}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {milestones
                .filter(m => m.streakType === selectedActivityType)
                .sort((a, b) => a.dayCount - b.dayCount)
                .map((milestone) => {
                  const userStreak = userStreaks.find(s => s.activityType === milestone.streakType);
                  const isCompleted = userStreak && userStreak.currentStreak >= milestone.dayCount;
                  const progress = userStreak ? calculateProgress(userStreak.currentStreak, milestone.dayCount) : 0;

                  return (
                    <Card key={milestone.id} className={`relative ${isCompleted ? 'border-green-500 bg-green-50' : ''}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Trophy className={`h-5 w-5 ${isCompleted ? 'text-green-600' : 'text-gray-400'}`} />
                            {milestone.dayCount} Days
                          </CardTitle>
                          {isCompleted && <Award className="h-5 w-5 text-green-600" />}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-gray-600">{milestone.description}</p>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">Reward:</span>
                          <Badge variant="secondary">
                            {milestone.rewardAmount} {milestone.rewardType}
                          </Badge>
                        </div>

                        {!isCompleted && userStreak && (
                          <div className="space-y-1">
                            <Progress value={progress} className="h-2" />
                            <div className="text-xs text-center text-gray-500">
                              {userStreak.currentStreak}/{milestone.dayCount} days
                            </div>
                          </div>
                        )}

                        {isCompleted && (
                          <Badge className="w-full justify-center" variant="default">
                            Completed!
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Streak Leaders
              </CardTitle>
            </CardHeader>
            <CardContent>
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
                <div className="space-y-3">
                  {leaderboard.map((entry, index) => (
                    <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-600 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{entry.email}</div>
                          <div className="text-sm text-gray-500">
                            {entry.totalActivities} total activities
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getStreakColor(entry.currentStreak)}`}>
                          {entry.currentStreak}
                        </div>
                        <div className="text-sm text-gray-500">days</div>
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
  );
};

export default StreaksBoard;