import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { API } from '../api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Medal, Star, Gift, Target, Award, Sparkles, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import { triggerAchievementConfetti, triggerEpicConfetti } from '@/components/ConfettiAnimation';

interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  requirementType: string;
  requirementValue: number;
  rewardXnrt: number;
  badgeColor: string;
  currentProgress: number;
  progressPercentage: number;
  isCompleted: boolean;
  isUnlocked: boolean;
  isClaimed: boolean;
  unlockedAt?: string;
}

interface AchievementStats {
  totalAchievements: number;
  unlockedAchievements: number;
  claimedAchievements: number;
  totalRewardsClaimed: number;
  completionPercentage: number;
}

interface UserStats {
  totalStaked: number;
  totalStakesCount: number;
  totalRoiEarned: number;
  daysActive: number;
  longestStakeDays: number;
  currentStreakDays: number;
  highestTierReached?: string;
}

const getBadgeColor = (color: string) => {
  const colorMap = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    gold: 'bg-yellow-500',
    yellow: 'bg-yellow-400',
    diamond: 'bg-cyan-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    bronze: 'bg-amber-600',
    mythic: 'bg-gradient-to-r from-purple-500 to-pink-500',
    gray: 'bg-gray-500',
  };
  return colorMap[color as keyof typeof colorMap] || 'bg-gray-500';
};

const getCategoryIcon = (category: string) => {
  const iconMap = {
    beginner: <Star className="w-5 h-5" />,
    staking: <TrendingUp className="w-5 h-5" />,
    earnings: <Gift className="w-5 h-5" />,
    commitment: <Target className="w-5 h-5" />,
    activity: <Sparkles className="w-5 h-5" />,
    streak: <Trophy className="w-5 h-5" />,
    tier: <Medal className="w-5 h-5" />,
  };
  return iconMap[category as keyof typeof iconMap] || <Award className="w-5 h-5" />;
};

export default function Rewards() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Fetch user achievement progress
  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ['/achievements/my-progress'],
    queryFn: async () => {
      const response = await API.get('/achievements/my-progress');
      return response.data;
    },
  });

  // Fetch achievement statistics
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['/achievements/stats'],
    queryFn: async () => {
      const response = await API.get('/achievements/stats');
      return response.data;
    },
  });

  // Claim achievement mutation
  const claimMutation = useMutation({
    mutationFn: async (achievementId: number) => {
      const response = await API.post(`/achievements/claim/${achievementId}`);
      return response.data;
    },
    onSuccess: (data, achievementId) => {
      // Find the achievement to determine confetti type
      const achievement = achievements.find(a => a.id === achievementId);
      const isEpic = achievement?.badgeColor === 'mythic' || achievement?.badgeColor === 'diamond' || data.reward >= 5000;
      
      // Trigger confetti animation
      if (isEpic) {
        triggerEpicConfetti();
      } else {
        triggerAchievementConfetti();
      }
      
      toast({
        title: 'Achievement Claimed!',
        description: `You earned ${data.reward} XNRT!`,
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['/achievements/my-progress'] });
      queryClient.invalidateQueries({ queryKey: ['/achievements/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/wallet'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to claim achievement',
        variant: 'destructive',
      });
    },
  });

  const achievements: Achievement[] = progressData?.achievements || [];
  const userStats: UserStats = progressData?.userStats || {};
  const achievementStats: AchievementStats = statsData || {
    totalAchievements: 0,
    unlockedAchievements: 0,
    claimedAchievements: 0,
    totalRewardsClaimed: 0,
    completionPercentage: 0
  };

  const categories = ['all', 'beginner', 'staking', 'earnings', 'commitment', 'activity', 'streak', 'tier'];
  
  const filteredAchievements = achievements.filter(
    (achievement) => selectedCategory === 'all' || achievement.category === selectedCategory
  );

  const formatNumber = (num: number | undefined | null) => {
    if (!num || typeof num !== 'number') return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (progressLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Staking Rewards Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track your achievements and earn rewards for your staking activities
          </p>
        </div>

        {/* Achievement Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Total Achievements
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {achievementStats.totalAchievements}
                  </p>
                </div>
                <Trophy className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Unlocked
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {achievementStats.unlockedAchievements}
                  </p>
                </div>
                <Medal className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Completion
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {achievementStats.completionPercentage}%
                  </p>
                </div>
                <Target className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Rewards Earned
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatNumber(achievementStats.totalRewardsClaimed)}
                  </p>
                </div>
                <Gift className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Stats */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Your Staking Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">Total Staked</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatNumber(userStats.totalStaked)} XNRT
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">Total Stakes</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userStats.totalStakesCount}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">ROI Earned</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatNumber(userStats.totalRoiEarned)} XNRT
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">Days Active</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userStats.daysActive}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">Longest Stake</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userStats.longestStakeDays} days
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">Current Streak</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {userStats.currentStreakDays} days
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievement Filters */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category} className="capitalize">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map((achievement) => (
            <Card key={achievement.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full ${getBadgeColor(achievement.badgeColor)} flex items-center justify-center text-white text-xl`}>
                      {achievement.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{achievement.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {getCategoryIcon(achievement.category)}
                        <span className="text-sm text-gray-600 dark:text-gray-300 capitalize">
                          {achievement.category}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {achievement.isCompleted && (
                      <Badge variant="default" className="bg-green-500">
                        Completed
                      </Badge>
                    )}
                    {achievement.isClaimed && (
                      <Badge variant="secondary">Claimed</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  {achievement.description}
                </p>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress</span>
                    <span>
                      {formatNumber(achievement.currentProgress)} / {formatNumber(achievement.requirementValue)}
                    </span>
                  </div>
                  <Progress value={achievement.progressPercentage} className="h-2" />
                </div>

                {/* Reward Information */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium">
                      {formatNumber(achievement.rewardXnrt)} XNRT
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    {achievement.progressPercentage.toFixed(1)}% Complete
                  </div>
                </div>

                {/* Action Button */}
                {achievement.isCompleted && !achievement.isClaimed && (
                  <Button 
                    onClick={() => claimMutation.mutate(achievement.id)}
                    disabled={claimMutation.isPending}
                    className="w-full"
                  >
                    {claimMutation.isPending ? 'Claiming...' : 'Claim Reward'}
                  </Button>
                )}

                {achievement.isClaimed && (
                  <div className="text-center text-sm text-green-600 dark:text-green-400 font-medium">
                    ✓ Reward Claimed
                  </div>
                )}

                {!achievement.isCompleted && (
                  <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                    Keep going to unlock this achievement!
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No achievements found
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Try selecting a different category or start staking to unlock achievements!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}