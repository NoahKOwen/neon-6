import { useEffect, useState } from "react";
import { useToast } from "../hooks/use-toast";
import API from "../api";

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

interface StakingStats {
  totalStaked: number;
  totalStakesCount: number;
  totalRoiEarned: number;
  daysActive: number;
  longestStakeDays: number;
  currentStreakDays: number;
  highestTierReached: string;
}

interface UserStake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  status: string;
  claimStatus?: string;
  tierName: string;
  roiPercent: number;
  durationDays: number;
}

interface DashboardData {
  achievements: Achievement[];
  userStats: StakingStats;
  recentStakes: UserStake[];
  achievementStats: {
    totalAchievements: number;
    unlockedAchievements: number;
    claimedAchievements: number;
    totalRewardsClaimed: number;
    completionPercentage: number;
  };
}

const StakingDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const [achievementsRes, achievementStatsRes, stakesRes] = await Promise.all([
        API.get("/achievements/my-progress"),
        API.get("/achievements/stats"),
        API.get("/stakes").catch(() => ({ data: [] }))
      ]);

      const achievements = achievementsRes.data?.achievements || [];
      const userStats = achievementsRes.data?.userStats || {};
      const achievementStats = achievementStatsRes.data || {};
      const stakes = stakesRes.data || [];

      setDashboardData({
        achievements,
        userStats,
        recentStakes: Array.isArray(stakes) ? stakes.slice(0, 5) : [],
        achievementStats,
      });

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast({
        title: "Error loading dashboard",
        description: "Failed to load your staking dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const claimAchievement = async (achievementId: number) => {
    try {
      setClaiming(achievementId);
      
      const response = await API.post(`/achievements/claim/${achievementId}`);
      
      toast({
        title: "Achievement claimed!",
        description: `You earned ${response.data.reward} XNRT!`,
      });

      // Refresh dashboard data
      await loadDashboardData();

    } catch (error: any) {
      console.error("Failed to claim achievement:", error);
      toast({
        title: "Claim failed",
        description: error.response?.data?.error || "Failed to claim achievement",
        variant: "destructive",
      });
    } finally {
      setClaiming(null);
    }
  };

  const getBadgeColor = (color: string) => {
    const colors: Record<string, string> = {
      bronze: "bg-gradient-to-r from-amber-600 to-amber-400",
      silver: "bg-gradient-to-r from-gray-400 to-gray-300",
      gold: "bg-gradient-to-r from-yellow-500 to-yellow-400",
      platinum: "bg-gradient-to-r from-blue-400 to-blue-300",
      diamond: "bg-gradient-to-r from-purple-500 to-purple-400",
      ruby: "bg-gradient-to-r from-red-500 to-red-400",
      emerald: "bg-gradient-to-r from-green-500 to-green-400",
      sapphire: "bg-gradient-to-r from-blue-600 to-blue-500",
      mythic: "bg-gradient-to-r from-purple-600 to-pink-500",
    };
    return colors[color] || "bg-gradient-to-r from-gray-400 to-gray-300";
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  const calculateMaturityDate = (startDate: string, durationDays: number): string => {
    const start = new Date(startDate);
    const maturity = new Date(start.getTime() + (durationDays * 24 * 60 * 60 * 1000));
    return maturity.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Loading your staking dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load dashboard data</p>
        <button 
          onClick={loadDashboardData}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const { achievements, userStats, recentStakes, achievementStats } = dashboardData;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Your Staking Dashboard</h1>
        <p className="text-blue-100 text-lg">
          Track your progress, earn achievements, and maximize your XNRT rewards
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {formatNumber(userStats.totalStaked || 0)}
          </div>
          <div className="text-gray-600">Total Staked XNRT</div>
        </div>
        
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {userStats.totalStakesCount || 0}
          </div>
          <div className="text-gray-600">Active Stakes</div>
        </div>
        
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {formatNumber(userStats.totalRoiEarned || 0)}
          </div>
          <div className="text-gray-600">ROI Earned</div>
        </div>
        
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">
            {userStats.daysActive || 0}
          </div>
          <div className="text-gray-600">Days Active</div>
        </div>
      </div>

      {/* Achievement Progress */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Achievement Progress</h2>
          <div className="text-sm text-gray-500">
            {achievementStats.unlockedAchievements} / {achievementStats.totalAchievements} unlocked
          </div>
        </div>
        
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Overall Progress</span>
            <span>{achievementStats.completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${achievementStats.completionPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((achievement) => (
            <div 
              key={achievement.id} 
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                achievement.isUnlocked 
                  ? 'border-green-200 bg-green-50' 
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${
                  achievement.isUnlocked 
                    ? getBadgeColor(achievement.badgeColor)
                    : 'bg-gray-400'
                }`}>
                  {achievement.icon}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {achievement.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {achievement.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Progress</span>
                      <span>
                        {formatNumber(achievement.currentProgress)} / {formatNumber(achievement.requirementValue)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          achievement.isCompleted ? 'bg-green-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${achievement.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {achievement.isCompleted && !achievement.isClaimed && (
                    <button
                      onClick={() => claimAchievement(achievement.id)}
                      disabled={claiming === achievement.id}
                      className="mt-3 w-full px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:opacity-50"
                    >
                      {claiming === achievement.id ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          <span>Claiming...</span>
                        </div>
                      ) : (
                        `Claim ${achievement.rewardXnrt} XNRT`
                      )}
                    </button>
                  )}

                  {achievement.isClaimed && (
                    <div className="mt-3 text-center text-sm text-green-600 font-medium">
                      ✓ Claimed
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {achievements.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No achievements available</p>
          </div>
        )}
      </div>

      {/* Recent Stakes */}
      <div className="bg-white rounded-lg border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Stakes</h2>
        
        {recentStakes.length > 0 ? (
          <div className="space-y-4">
            {recentStakes.map((stake) => (
              <div key={stake.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-3 h-3 rounded-full ${
                    stake.status === 'active' ? 'bg-green-500' :
                    stake.status === 'matured' ? 'bg-blue-500' :
                    'bg-gray-500'
                  }`}></div>
                  
                  <div>
                    <div className="font-medium">{stake.tierName}</div>
                    <div className="text-sm text-gray-500">
                      {formatNumber(stake.amount)} XNRT • {stake.durationDays} days
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {Number(stake.roiPercent).toFixed(2)}% ROI
                  </div>
                  <div className="text-xs text-gray-500">
                    Matures: {calculateMaturityDate(stake.startDate, stake.durationDays)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No recent stakes found</p>
            <p className="text-sm text-gray-400 mt-1">
              Start staking to see your activity here
            </p>
          </div>
        )}
      </div>

      {/* Achievement Categories */}
      <div className="bg-white rounded-lg border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Achievement Categories</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-4xl mb-3">🏆</div>
            <h3 className="font-semibold text-gray-900 mb-2">Staking Milestones</h3>
            <p className="text-sm text-gray-600">
              Unlock achievements for reaching staking goals and milestones
            </p>
          </div>
          
          <div className="text-center p-6 bg-green-50 rounded-lg">
            <div className="text-4xl mb-3">💎</div>
            <h3 className="font-semibold text-gray-900 mb-2">Loyalty Rewards</h3>
            <p className="text-sm text-gray-600">
              Earn badges for consistent activity and platform loyalty
            </p>
          </div>
          
          <div className="text-center p-6 bg-purple-50 rounded-lg">
            <div className="text-4xl mb-3">⭐</div>
            <h3 className="font-semibold text-gray-900 mb-2">Special Events</h3>
            <p className="text-sm text-gray-600">
              Limited-time achievements for special events and promotions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StakingDashboard;