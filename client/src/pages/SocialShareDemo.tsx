import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShareAchievementButton } from '@/components/ShareAchievementButton';
import { Trophy, Award, Star, Crown, Diamond } from 'lucide-react';

// Mock achievement data for demonstration
const mockAchievements = [
  {
    id: 1,
    name: "First Stake Master",
    description: "Complete your first staking transaction and earn XNRT rewards",
    icon: "🏆",
    category: "staking",
    requirementType: "stake_count",
    requirementValue: 1,
    rewardXnrt: 100,
    badgeColor: "gold",
    isActive: true,
    createdAt: "2025-06-28",
    currentProgress: 1,
    progressPercentage: 100,
    isCompleted: true,
    isUnlocked: true,
    isClaimed: true,
    unlockedAt: "2025-06-28T10:30:00Z"
  },
  {
    id: 2,
    name: "High Roller",
    description: "Stake 50,000 XNRT or more in a single transaction",
    icon: "💎",
    category: "staking",
    requirementType: "single_stake_amount",
    requirementValue: 50000,
    rewardXnrt: 2500,
    badgeColor: "diamond",
    isActive: true,
    createdAt: "2025-06-28",
    currentProgress: 75000,
    progressPercentage: 100,
    isCompleted: true,
    isUnlocked: true,
    isClaimed: true,
    unlockedAt: "2025-06-28T14:15:00Z"
  },
  {
    id: 3,
    name: "Referral Champion",
    description: "Successfully refer 10 users to the platform",
    icon: "👑",
    category: "referral",
    requirementType: "referral_count",
    requirementValue: 10,
    rewardXnrt: 5000,
    badgeColor: "mythic",
    isActive: true,
    createdAt: "2025-06-28",
    currentProgress: 10,
    progressPercentage: 100,
    isCompleted: true,
    isUnlocked: true,
    isClaimed: true,
    unlockedAt: "2025-06-28T16:45:00Z"
  }
];

const mockUserStats = {
  totalAchievements: 25,
  totalRewards: 12750,
  stakingLevel: "diamond"
};

export default function SocialShareDemo() {
  const [selectedAchievement, setSelectedAchievement] = useState(mockAchievements[0]);

  const getBadgeColor = (badgeColor: string) => {
    switch (badgeColor) {
      case 'gold': return 'bg-yellow-500';
      case 'diamond': return 'bg-blue-500';
      case 'mythic': return 'bg-purple-600';
      case 'silver': return 'bg-gray-400';
      default: return 'bg-gray-500';
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case '🏆': return Trophy;
      case '💎': return Diamond;
      case '👑': return Crown;
      case '⭐': return Star;
      default: return Award;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-4">
            Social Sharing Demo
          </h1>
          <p className="text-gray-300 text-lg">
            Test the achievement sharing functionality across different social media platforms
          </p>
        </div>

        {/* Achievement Selection */}
        <Card className="bg-slate-800/50 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Select Achievement to Share</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {mockAchievements.map((achievement) => {
                const IconComponent = getIcon(achievement.icon);
                return (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedAchievement.id === achievement.id
                        ? 'border-blue-400 bg-blue-500/10'
                        : 'border-slate-600 hover:border-slate-500'
                    }`}
                    onClick={() => setSelectedAchievement(achievement)}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${getBadgeColor(achievement.badgeColor)}`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{achievement.name}</h3>
                        <p className="text-gray-300 text-sm">{achievement.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={`${getBadgeColor(achievement.badgeColor)} text-white`}>
                            {achievement.badgeColor.toUpperCase()}
                          </Badge>
                          <span className="text-yellow-400 font-medium">
                            💰 {achievement.rewardXnrt.toLocaleString()} XNRT
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Sharing Options */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Selected Achievement Preview */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Selected Achievement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{selectedAchievement.icon}</div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedAchievement.name}</h3>
                    <Badge className={`${getBadgeColor(selectedAchievement.badgeColor)} text-white`}>
                      {selectedAchievement.badgeColor.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-300">{selectedAchievement.description}</p>
                <div className="p-3 bg-slate-700/50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Reward:</span>
                    <span className="text-yellow-400 font-bold">
                      {selectedAchievement.rewardXnrt.toLocaleString()} XNRT
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Share Button Variants */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Share Button Variants</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Default Button */}
              <div>
                <h4 className="text-gray-300 mb-2">Default Button</h4>
                <ShareAchievementButton
                  achievement={selectedAchievement}
                  userStats={mockUserStats}
                  variant="default"
                />
              </div>

              {/* Compact Button */}
              <div>
                <h4 className="text-gray-300 mb-2">Compact Button</h4>
                <ShareAchievementButton
                  achievement={selectedAchievement}
                  userStats={mockUserStats}
                  variant="compact"
                />
              </div>

              {/* User Statistics Display */}
              <div className="p-4 bg-slate-700/50 rounded-lg">
                <h4 className="text-white font-semibold mb-3">User Statistics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Total Achievements:</span>
                    <span className="text-white">{mockUserStats.totalAchievements}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Total Rewards:</span>
                    <span className="text-yellow-400">{mockUserStats.totalRewards.toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Staking Level:</span>
                    <span className="text-blue-400">{mockUserStats.stakingLevel.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Feature Description */}
        <Card className="bg-slate-800/50 border-slate-700 mt-8">
          <CardHeader>
            <CardTitle className="text-white">Social Sharing Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-white font-semibold mb-3">Supported Platforms</h4>
                <ul className="space-y-2 text-gray-300">
                  <li>• Twitter/X - Optimized with hashtags</li>
                  <li>• Facebook - Detailed descriptions</li>
                  <li>• LinkedIn - Professional format</li>
                  <li>• Copy to clipboard - Custom formatting</li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Features</h4>
                <ul className="space-y-2 text-gray-300">
                  <li>• Automatic image generation</li>
                  <li>• Platform-specific text formatting</li>
                  <li>• Achievement statistics included</li>
                  <li>• Download achievement cards</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Floating Share Button Demo */}
      <ShareAchievementButton
        achievement={selectedAchievement}
        userStats={mockUserStats}
        variant="floating"
      />
    </div>
  );
}