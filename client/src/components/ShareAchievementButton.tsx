import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Share2 } from 'lucide-react';
import { SocialShare } from './SocialShare';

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

interface ShareAchievementButtonProps {
  achievement: Achievement;
  userStats?: {
    totalAchievements: number;
    totalRewards: number;
    stakingLevel: string;
  };
  variant?: 'default' | 'floating' | 'compact';
  className?: string;
}

export function ShareAchievementButton({ 
  achievement, 
  userStats, 
  variant = 'default',
  className = ''
}: ShareAchievementButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getButtonStyle = () => {
    switch (variant) {
      case 'floating':
        return 'fixed bottom-6 right-6 z-50 rounded-full w-14 h-14 p-0 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200';
      case 'compact':
        return 'p-2 h-8 bg-blue-600 hover:bg-blue-700';
      default:
        return 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white';
    }
  };

  const getButtonContent = () => {
    switch (variant) {
      case 'floating':
        return <Share2 className="h-6 w-6" />;
      case 'compact':
        return <Share2 className="h-4 w-4" />;
      default:
        return (
          <>
            <Share2 className="h-4 w-4 mr-2" />
            Share Achievement
          </>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className={`${getButtonStyle()} ${className}`}>
          {getButtonContent()}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-transparent border-0 shadow-none max-w-fit p-0">
        <SocialShare 
          achievement={achievement}
          userStats={userStats}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export default ShareAchievementButton;