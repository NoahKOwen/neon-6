import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Crown, Diamond, Zap, Target, Award, Gift } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import ConfettiAnimation, { triggerAchievementConfetti, triggerEpicConfetti } from './ConfettiAnimation';
import ShareAchievementButton from './ShareAchievementButton';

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

interface AchievementShowcaseProps {
  achievements: Achievement[];
  onClaimAchievement: (id: number) => Promise<void>;
  isLoading?: boolean;
}

interface UserStats {
  totalAchievements: number;
  totalRewards: number;
  stakingLevel: string;
}

const getBadgeGradient = (color: string) => {
  const gradients = {
    bronze: 'from-amber-600 via-amber-500 to-yellow-600',
    silver: 'from-gray-400 via-gray-300 to-gray-500',
    gold: 'from-yellow-500 via-yellow-400 to-amber-500',
    platinum: 'from-gray-300 via-white to-gray-400',
    diamond: 'from-blue-400 via-cyan-300 to-blue-500',
    mythic: 'from-purple-600 via-pink-500 to-red-500',
    green: 'from-green-500 via-emerald-400 to-green-600',
    blue: 'from-blue-500 via-blue-400 to-indigo-500',
    purple: 'from-purple-500 via-violet-400 to-purple-600',
    red: 'from-red-500 via-pink-400 to-red-600',
    orange: 'from-orange-500 via-yellow-400 to-orange-600',
    yellow: 'from-yellow-500 via-yellow-400 to-amber-500'
  };
  return gradients[color as keyof typeof gradients] || gradients.blue;
};

const getIconComponent = (iconName: string) => {
  const icons = {
    '🌱': Trophy,
    '⭐': Star,
    '💎': Diamond,
    '👑': Crown,
    '💰': Gift,
    '💪': Zap,
    '🔥': Target,
    '📈': Award,
    '🏆': Trophy,
    '🌟': Star
  };
  
  const IconComponent = icons[iconName as keyof typeof icons] || Trophy;
  return IconComponent;
};

const FloatingParticles = ({ isVisible }: { isVisible: boolean }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full"
              initial={{ 
                x: Math.random() * 300, 
                y: 300, 
                opacity: 0,
                scale: 0
              }}
              animate={{ 
                y: -50, 
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
                x: Math.random() * 300
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 2 + Math.random(),
                delay: i * 0.1,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

const AchievementCard = ({ 
  achievement, 
  onClaim,
  index,
  userStats
}: { 
  achievement: Achievement; 
  onClaim: (id: number) => Promise<void>;
  index: number;
  userStats: UserStats;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const IconComponent = getIconComponent(achievement.icon);

  const handleClaim = async () => {
    setIsClaiming(true);
    setShowParticles(true);
    try {
      await onClaim(achievement.id);
      
      // Trigger confetti based on achievement rarity
      const isEpic = achievement.badgeColor === 'mythic' || achievement.badgeColor === 'diamond' || achievement.rewardXnrt >= 5000;
      if (isEpic) {
        triggerEpicConfetti();
      } else {
        triggerAchievementConfetti();
      }
      
      setTimeout(() => setShowParticles(false), 3000);
    } catch (error) {
      console.error('Failed to claim achievement:', error);
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        type: "spring",
        stiffness: 100
      }}
      whileHover={{ 
        y: -5, 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      className="relative"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className={`
        relative overflow-hidden transition-all duration-300 border-2
        ${achievement.isCompleted 
          ? 'border-yellow-400 shadow-lg shadow-yellow-400/20' 
          : achievement.isUnlocked 
            ? 'border-blue-400 shadow-lg shadow-blue-400/20'
            : 'border-gray-200 shadow-sm'
        }
        ${isHovered ? 'shadow-xl' : ''}
      `}>
        <FloatingParticles isVisible={showParticles} />
        
        {/* Animated Background */}
        <motion.div
          className={`
            absolute inset-0 opacity-10 bg-gradient-to-br
            ${getBadgeGradient(achievement.badgeColor)}
          `}
          animate={{
            opacity: isHovered ? 0.2 : 0.1,
            scale: isHovered ? 1.1 : 1
          }}
          transition={{ duration: 0.3 }}
        />

        <CardHeader className="relative z-10 pb-3">
          <div className="flex items-center justify-between">
            <motion.div
              className={`
                p-3 rounded-full bg-gradient-to-br shadow-lg
                ${getBadgeGradient(achievement.badgeColor)}
              `}
              animate={{
                rotate: isHovered ? 360 : 0,
                scale: isHovered ? 1.1 : 1
              }}
              transition={{ 
                duration: 0.6,
                type: "spring",
                stiffness: 200
              }}
            >
              <IconComponent className="w-6 h-6 text-white" />
            </motion.div>
            
            <div className="flex gap-2">
              {achievement.isCompleted && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring" }}
                >
                  <Badge 
                    variant="default" 
                    className="bg-green-500 text-white border-green-600"
                  >
                    ✓ Completed
                  </Badge>
                </motion.div>
              )}
              
              {achievement.isClaimed && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                >
                  <Badge 
                    variant="default" 
                    className="bg-yellow-500 text-white border-yellow-600"
                  >
                    🏆 Claimed
                  </Badge>
                </motion.div>
              )}
              
              {achievement.isClaimed && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring" }}
                >
                  <ShareAchievementButton 
                    achievement={achievement}
                    variant="compact"
                    userStats={userStats}
                  />
                </motion.div>
              )}
            </div>
          </div>
          
          <CardTitle className="text-lg font-bold text-gray-800">
            {achievement.name}
          </CardTitle>
          
          <p className="text-sm text-gray-600 leading-relaxed">
            {achievement.description}
          </p>
        </CardHeader>

        <CardContent className="relative z-10 space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium text-gray-800">
                {achievement.progressPercentage.toFixed(1)}%
              </span>
            </div>
            
            <div className="relative">
              <Progress 
                value={achievement.progressPercentage} 
                className="h-3 bg-gray-200"
              />
              <motion.div
                className={`
                  absolute top-0 left-0 h-3 rounded-full
                  bg-gradient-to-r ${getBadgeGradient(achievement.badgeColor)}
                `}
                initial={{ width: 0 }}
                animate={{ width: `${achievement.progressPercentage}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
              />
            </div>
            
            <div className="text-xs text-gray-500">
              {achievement.currentProgress.toLocaleString()} / {achievement.requirementValue.toLocaleString()}
            </div>
          </div>

          {/* Reward Section */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-gray-700">Reward</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-orange-600">
                {achievement.rewardXnrt.toLocaleString()}
              </span>
              <span className="text-sm text-gray-600">XNRT</span>
            </div>
          </div>

          {/* Claim Button */}
          {achievement.isCompleted && !achievement.isClaimed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleClaim}
                disabled={isClaiming}
                className={`
                  w-full bg-gradient-to-r font-semibold
                  ${getBadgeGradient(achievement.badgeColor)}
                  hover:shadow-lg transition-all duration-300
                  disabled:opacity-50
                `}
              >
                {isClaiming ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <Trophy className="w-4 h-4 mr-2" />
                    Claim {achievement.rewardXnrt} XNRT
                  </>
                )}
              </Button>
            </motion.div>
          )}

          {/* Category Badge */}
          <div className="flex justify-center">
            <Badge 
              variant="outline" 
              className="text-xs capitalize"
            >
              {achievement.category}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const CategoryFilter = ({ 
  categories, 
  selectedCategory, 
  onSelectCategory 
}: {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}) => {
  return (
    <div className="flex flex-wrap gap-2 justify-center mb-8">
      {categories.map((category, index) => (
        <motion.button
          key={category}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectCategory(category)}
          className={`
            px-4 py-2 rounded-full font-medium transition-all duration-200
            ${selectedCategory === category
              ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }
          `}
        >
          {category === 'all' ? 'All Achievements' : category.charAt(0).toUpperCase() + category.slice(1)}
        </motion.button>
      ))}
    </div>
  );
};

export default function AchievementShowcase({ 
  achievements, 
  onClaimAchievement,
  isLoading = false 
}: AchievementShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'progress' | 'reward' | 'name'>('progress');

  const categories = ['all', ...Array.from(new Set(achievements.map(a => a.category)))];

  // Calculate user stats for social sharing
  const userStats: UserStats = {
    totalAchievements: achievements.length,
    totalRewards: achievements.reduce((sum: number, a: Achievement) => sum + (a.isClaimed ? a.rewardXnrt : 0), 0),
    stakingLevel: achievements.find(a => a.isClaimed)?.badgeColor || 'bronze'
  };

  const filteredAchievements = achievements
    .filter(achievement => 
      selectedCategory === 'all' || achievement.category === selectedCategory
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'progress':
          return b.progressPercentage - a.progressPercentage;
        case 'reward':
          return b.rewardXnrt - a.rewardXnrt;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Achievement Showcase
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Track your progress, unlock amazing rewards, and showcase your accomplishments!
        </p>
      </motion.div>

      {/* Category Filter */}
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Sort Controls */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex justify-center gap-4"
      >
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="progress">Sort by Progress</option>
          <option value="reward">Sort by Reward</option>
          <option value="name">Sort by Name</option>
        </select>
      </motion.div>

      {/* Achievement Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredAchievements.map((achievement, index) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              onClaim={onClaimAchievement}
              index={index}
              userStats={userStats}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {filteredAchievements.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No achievements found
          </h3>
          <p className="text-gray-500">
            Try selecting a different category or check back later!
          </p>
        </motion.div>
      )}
    </div>
  );
}