import { useEffect, useState } from "react";
import { useToast } from "../hooks/use-toast";
import API from "../api";
import AchievementShowcase from "../components/AchievementShowcase";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { triggerAchievementConfetti, triggerEpicConfetti } from "../components/ConfettiAnimation";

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
  isActive: boolean;
  createdAt: string;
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

export default function StakingDashboard() {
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
      
      // Fetch user achievements and progress
      const achievementsResponse = await API.get('/achievements/my-progress');
      const achievements = achievementsResponse.data || [];

      // Fetch actual staking data using unified API
      const stakingResponse = await API.get('/unified/staking');
      let stakes = [];
      
      if (stakingResponse.data?.success && stakingResponse.data?.data?.stakes) {
        stakes = stakingResponse.data.data.stakes;
      } else if (stakingResponse.data?.success && stakingResponse.data?.data) {
        stakes = stakingResponse.data.data;
      } else if (Array.isArray(stakingResponse.data)) {
        stakes = stakingResponse.data;
      }

      // Calculate achievement stats
      const totalAchievements = achievements.length;
      const unlockedAchievements = achievements.filter((a: Achievement) => a.isUnlocked).length;
      const claimedAchievements = achievements.filter((a: Achievement) => a.isClaimed).length;
      const totalRewardsClaimed = achievements
        .filter((a: Achievement) => a.isClaimed)
        .reduce((sum: number, a: Achievement) => sum + a.rewardXnrt, 0);
      const completionPercentage = totalAchievements > 0 
        ? Math.round((unlockedAchievements / totalAchievements) * 100) 
        : 0;

      const achievementStats = {
        totalAchievements,
        unlockedAchievements,
        claimedAchievements,
        totalRewardsClaimed,
        completionPercentage,
      };

      // Calculate real user stats from actual stakes
      const totalStaked = stakes.reduce((sum: number, stake: any) => sum + (stake.amount || 0), 0);
      const totalStakesCount = stakes.length;
      const totalRoiEarned = stakes.reduce((sum: number, stake: any) => {
        // Calculate potential ROI based on current progress
        const roi = (stake.amount * (stake.roiPercent / 100)) || 0;
        return sum + roi;
      }, 0);

      // Calculate days active (days since first stake)
      const firstStakeDate = stakes.length > 0 
        ? new Date(Math.min(...stakes.map((s: any) => new Date(s.startDate).getTime())))
        : new Date();
      const daysActive = Math.max(0, Math.floor((Date.now() - firstStakeDate.getTime()) / (1000 * 60 * 60 * 24)));

      // Find longest stake duration
      const longestStakeDays = stakes.length > 0
        ? Math.max(...stakes.map((s: any) => s.durationDays || 0))
        : 0;

      // Calculate current streak (consecutive days with active stakes)
      const currentStreakDays = stakes.filter((s: any) => s.status === 'active').length > 0 ? daysActive : 0;

      // Find highest tier reached
      const tierOrder = ['Elite', 'Master', 'Legend', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Mythic'];
      const highestTierReached = stakes.length > 0
        ? stakes.reduce((highest: string, stake: any) => {
            const currentTierIndex = tierOrder.indexOf(stake.tierName);
            const highestTierIndex = tierOrder.indexOf(highest);
            return currentTierIndex > highestTierIndex ? stake.tierName : highest;
          }, 'Elite')
        : "None";

      const userStats: StakingStats = {
        totalStaked,
        totalStakesCount,
        totalRoiEarned,
        daysActive,
        longestStakeDays,
        currentStreakDays,
        highestTierReached
      };

      const recentStakes: UserStake[] = stakes.slice(0, 5); // Show 5 most recent stakes

      setDashboardData({
        achievements,
        userStats,
        recentStakes,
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
      
      // Find the achievement to determine confetti type
      const achievement = dashboardData?.achievements.find(a => a.id === achievementId);
      const isEpic = achievement?.badgeColor === 'mythic' || achievement?.badgeColor === 'diamond' || response.data.reward >= 5000;
      
      // Trigger confetti animation
      if (isEpic) {
        triggerEpicConfetti();
      } else {
        triggerAchievementConfetti();
      }
      
      toast({
        title: "Achievement claimed!",
        description: `You earned ${response.data.reward} XNRT!`,
      });

      // Refresh dashboard data
      await loadDashboardData();

    } catch (error: any) {
      console.error("Failed to claim achievement:", error);
      toast({
        title: "Failed to claim achievement",
        description: error.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setClaiming(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Loading your achievements...</p>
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

  const { achievements } = dashboardData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Navigation Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link 
              href="/dashboard" 
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">Achievements</h1>
            <div></div> {/* Spacer for flexbox alignment */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <AchievementShowcase
          achievements={achievements}
          onClaimAchievement={claimAchievement}
          isLoading={loading}
        />
      </div>
    </div>
  );
}