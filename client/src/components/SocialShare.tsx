import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Share2, 
  Twitter, 
  Facebook, 
  Linkedin, 
  Instagram,
  Copy,
  Download,
  X
} from 'lucide-react';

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

interface SocialShareProps {
  achievement: Achievement;
  userStats?: {
    totalAchievements: number;
    totalRewards: number;
    stakingLevel: string;
  };
  onClose?: () => void;
}

export function SocialShare({ achievement, userStats, onClose }: SocialShareProps) {
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const { toast } = useToast();

  const shareData = {
    title: `🏆 Achievement Unlocked: ${achievement.name}`,
    description: `I just earned the "${achievement.name}" achievement on XNRT Platform and received ${achievement.rewardXnrt} XNRT tokens! ${achievement.description}`,
    url: window.location.origin,
    hashtags: ['XNRT', 'Cryptocurrency', 'Achievement', 'Staking', 'DeFi']
  };

  const generateShareText = (platform: string) => {
    const rarity = achievement.badgeColor || 'bronze'; // Use badgeColor as rarity indicator
    const baseText = `🏆 Achievement Unlocked: ${achievement.name}\n\n${achievement.description}\n\n💰 Reward: ${achievement.rewardXnrt} XNRT\n🏅 Badge: ${rarity.toUpperCase()}\n\n`;
    
    switch (platform) {
      case 'twitter':
        return `${baseText}Join me on XNRT Platform! ${shareData.hashtags.map(tag => `#${tag}`).join(' ')}\n\n${shareData.url}`;
      case 'facebook':
        return `${baseText}Check out XNRT Platform and start earning rewards!\n\n${shareData.url}`;
      case 'linkedin':
        return `${baseText}Excited to share my progress in the crypto staking space. XNRT Platform offers amazing opportunities for passive income through staking.\n\n${shareData.url}`;
      default:
        return baseText;
    }
  };

  const handleShare = async (platform: string) => {
    const text = generateShareText(platform);
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareData.url)}&quote=${encodeURIComponent(text)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareData.url)}&summary=${encodeURIComponent(text)}`;
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(text + '\n\n' + shareData.url);
          toast({
            title: "Copied to clipboard!",
            description: "Share text has been copied to your clipboard.",
          });
          return;
        } catch (err) {
          toast({
            title: "Copy failed",
            description: "Unable to copy to clipboard. Please try again.",
            variant: "destructive",
          });
          return;
        }
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
      toast({
        title: "Opening share dialog",
        description: `Sharing your achievement on ${platform}`,
      });
    }
  };

  const handleDownloadImage = async () => {
    setIsGeneratingImage(true);
    try {
      // Create a canvas to generate an achievement card image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Unable to create canvas context');
      }

      // Set canvas size
      canvas.width = 800;
      canvas.height = 600;

      // Create gradient background
      const gradient = ctx.createLinearGradient(0, 0, 800, 600);
      gradient.addColorStop(0, '#1e293b');
      gradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 800, 600);

      // Add XNRT Platform branding
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('XNRT Platform', 400, 80);

      // Add achievement title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Arial';
      ctx.fillText('🏆 Achievement Unlocked!', 400, 160);

      // Add achievement name
      ctx.font = 'bold 36px Arial';
      ctx.fillText(achievement.name, 400, 220);

      // Add description (word wrap)
      ctx.font = '24px Arial';
      ctx.fillStyle = '#cbd5e1';
      const words = achievement.description.split(' ');
      let line = '';
      let y = 280;
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        
        if (testWidth > 600 && i > 0) {
          ctx.fillText(line, 400, y);
          line = words[i] + ' ';
          y += 30;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 400, y);

      // Add reward info
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 28px Arial';
      ctx.fillText(`💰 Reward: ${achievement.rewardXnrt} XNRT`, 400, y + 80);

      // Add badge color
      ctx.fillStyle = getRarityColor(achievement.badgeColor);
      ctx.font = 'bold 24px Arial';
      ctx.fillText(`🏅 Badge: ${achievement.badgeColor.toUpperCase()}`, 400, y + 120);

      // Add website
      ctx.fillStyle = '#64748b';
      ctx.font = '20px Arial';
      ctx.fillText('Visit: XNRT Platform', 400, y + 160);

      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `XNRT-Achievement-${achievement.name.replace(/\s+/g, '-')}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          
          toast({
            title: "Image downloaded!",
            description: "Your achievement card has been saved to your device.",
          });
        }
      }, 'image/png');

    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: "Download failed",
        description: "Unable to generate achievement image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#6b7280';
      case 'rare': return '#3b82f6';
      case 'epic': return '#8b5cf6';
      case 'legendary': return '#f59e0b';
      case 'mythic': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-600';
      case 'rare': return 'bg-blue-600';
      case 'epic': return 'bg-purple-600';
      case 'legendary': return 'bg-orange-600';
      case 'mythic': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  return (
    <Card className="bg-slate-900/95 border-slate-700 max-w-md mx-auto">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Share2 className="h-5 w-5 text-blue-400" />
            Share Achievement
          </h3>
          {onClose && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Achievement Preview */}
        <div className="mb-6 p-4 bg-slate-800/50 rounded-lg border border-slate-600">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-2xl">{achievement.icon}</div>
            <div>
              <h4 className="font-semibold text-white">{achievement.name}</h4>
              <Badge className={`${getRarityBadgeColor(achievement.badgeColor)} text-white`}>
                {achievement.badgeColor.toUpperCase()}
              </Badge>
            </div>
          </div>
          <p className="text-gray-300 text-sm mb-2">{achievement.description}</p>
          <p className="text-yellow-400 font-semibold">💰 {achievement.rewardXnrt} XNRT</p>
        </div>

        {/* Share Options */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button 
              onClick={() => handleShare('twitter')}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Twitter className="h-4 w-4 mr-2" />
              Twitter
            </Button>
            <Button 
              onClick={() => handleShare('facebook')}
              className="bg-blue-700 hover:bg-blue-800 text-white"
            >
              <Facebook className="h-4 w-4 mr-2" />
              Facebook
            </Button>
            <Button 
              onClick={() => handleShare('linkedin')}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Linkedin className="h-4 w-4 mr-2" />
              LinkedIn
            </Button>
            <Button 
              onClick={() => handleShare('copy')}
              variant="outline"
              className="border-slate-600 text-white hover:bg-slate-700"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Text
            </Button>
          </div>
          
          <Button 
            onClick={handleDownloadImage}
            disabled={isGeneratingImage}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            <Download className="h-4 w-4 mr-2" />
            {isGeneratingImage ? 'Generating...' : 'Download Image'}
          </Button>
        </div>

        {userStats && (
          <div className="mt-4 pt-4 border-t border-slate-600">
            <p className="text-xs text-gray-400 text-center">
              Total Achievements: {userStats.totalAchievements} | 
              Total Rewards: {userStats.totalRewards} XNRT
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SocialShare;