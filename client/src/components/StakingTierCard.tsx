import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  Clock,
  Zap,
  Star,
  Crown,
  Gem,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

interface StakingTier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount: number;
  maxAmount: number;
}

interface StakingTierCardProps {
  tier: StakingTier;
  isSelected: boolean;
  onSelect: (tier: StakingTier) => void;
  className?: string;
}

const getTierIcon = (tierName: string) => {
  const name = tierName.toLowerCase();
  switch (name) {
    case 'elite': return <Star className="h-5 w-5" />;
    case 'master': return <Crown className="h-5 w-5" />;
    case 'legend': return <Zap className="h-5 w-5" />;
    case 'silver': return <Target className="h-5 w-5" />;
    case 'gold': return <Crown className="h-5 w-5" />;
    case 'platinum': return <Gem className="h-5 w-5" />;
    case 'diamond': return <Gem className="h-5 w-5" />;
    case 'emerald': return <Gem className="h-5 w-5" />;
    case 'ruby': return <Gem className="h-5 w-5" />;
    case 'sapphire': return <Gem className="h-5 w-5" />;
    case 'mythic': return <Sparkles className="h-5 w-5" />;
    default: return <Star className="h-5 w-5" />;
  }
};

const getTierColors = (tierName: string) => {
  const name = tierName.toLowerCase();
  switch (name) {
    case 'elite':
      return {
        gradient: "from-blue-600/20 via-blue-500/10 to-blue-600/20",
        border: "border-blue-400/30",
        accent: "text-blue-400",
        bg: "bg-blue-500/10",
        glow: "shadow-blue-500/20",
        selectedGlow: "ring-blue-400/50 shadow-blue-400/30"
      };
    case 'master':
      return {
        gradient: "from-purple-600/20 via-purple-500/10 to-purple-600/20",
        border: "border-purple-400/30",
        accent: "text-purple-400",
        bg: "bg-purple-500/10",
        glow: "shadow-purple-500/20",
        selectedGlow: "ring-purple-400/50 shadow-purple-400/30"
      };
    case 'legend':
      return {
        gradient: "from-amber-600/20 via-amber-500/10 to-amber-600/20",
        border: "border-amber-400/30",
        accent: "text-amber-400",
        bg: "bg-amber-500/10",
        glow: "shadow-amber-500/20",
        selectedGlow: "ring-amber-400/50 shadow-amber-400/30"
      };
    case 'silver':
      return {
        gradient: "from-gray-600/20 via-gray-500/10 to-gray-600/20",
        border: "border-gray-400/30",
        accent: "text-gray-400",
        bg: "bg-gray-500/10",
        glow: "shadow-gray-500/20",
        selectedGlow: "ring-gray-400/50 shadow-gray-400/30"
      };
    case 'gold':
      return {
        gradient: "from-yellow-600/20 via-yellow-500/10 to-yellow-600/20",
        border: "border-yellow-400/30",
        accent: "text-yellow-400",
        bg: "bg-yellow-500/10",
        glow: "shadow-yellow-500/20",
        selectedGlow: "ring-yellow-400/50 shadow-yellow-400/30"
      };
    case 'platinum':
      return {
        gradient: "from-cyan-600/20 via-cyan-500/10 to-cyan-600/20",
        border: "border-cyan-400/30",
        accent: "text-cyan-400",
        bg: "bg-cyan-500/10",
        glow: "shadow-cyan-500/20",
        selectedGlow: "ring-cyan-400/50 shadow-cyan-400/30"
      };
    case 'diamond':
      return {
        gradient: "from-blue-600/20 via-white/5 to-blue-600/20",
        border: "border-blue-300/40",
        accent: "text-blue-300",
        bg: "bg-blue-400/10",
        glow: "shadow-blue-400/25",
        selectedGlow: "ring-blue-300/60 shadow-blue-300/40"
      };
    case 'emerald':
      return {
        gradient: "from-emerald-600/20 via-emerald-500/10 to-emerald-600/20",
        border: "border-emerald-400/30",
        accent: "text-emerald-400",
        bg: "bg-emerald-500/10",
        glow: "shadow-emerald-500/20",
        selectedGlow: "ring-emerald-400/50 shadow-emerald-400/30"
      };
    case 'ruby':
      return {
        gradient: "from-red-600/20 via-red-500/10 to-red-600/20",
        border: "border-red-400/30",
        accent: "text-red-400",
        bg: "bg-red-500/10",
        glow: "shadow-red-500/20",
        selectedGlow: "ring-red-400/50 shadow-red-400/30"
      };
    case 'sapphire':
      return {
        gradient: "from-indigo-600/20 via-indigo-500/10 to-indigo-600/20",
        border: "border-indigo-400/30",
        accent: "text-indigo-400",
        bg: "bg-indigo-500/10",
        glow: "shadow-indigo-500/20",
        selectedGlow: "ring-indigo-400/50 shadow-indigo-400/30"
      };
    case 'mythic':
      return {
        gradient: "from-pink-600/20 via-purple-500/10 to-pink-600/20",
        border: "border-pink-400/30",
        accent: "text-pink-400",
        bg: "bg-gradient-to-r from-pink-500/10 to-purple-500/10",
        glow: "shadow-pink-500/20",
        selectedGlow: "ring-pink-400/50 shadow-pink-400/30"
      };
    default:
      return {
        gradient: "from-gray-600/20 via-gray-500/10 to-gray-600/20",
        border: "border-gray-400/30",
        accent: "text-gray-400",
        bg: "bg-gray-500/10",
        glow: "shadow-gray-500/20",
        selectedGlow: "ring-gray-400/50 shadow-gray-400/30"
      };
  }
};

export const StakingTierCard: React.FC<StakingTierCardProps> = ({
  tier,
  isSelected,
  onSelect,
  className = "",
}) => {
  const colors = getTierColors(tier.name);
  
  return (
    <Card 
      className={`
        relative group cursor-pointer transition-all duration-300 
        bg-slate-900/50 backdrop-blur-xl border-slate-700/50 hover:border-slate-600/50
        ${isSelected ? `ring-2 ${colors.selectedGlow}` : ''}
        hover:scale-105 hover:${colors.glow}
        ${className}
      `}
      onClick={() => onSelect(tier)}
    >
      {/* Animated background gradient */}
      <div className={`
        absolute inset-0 rounded-lg bg-gradient-to-br ${colors.gradient}
        opacity-50 group-hover:opacity-70 transition-opacity duration-300
      `} />
      
      {/* Glowing border effect */}
      <div className={`
        absolute inset-0 rounded-lg border ${colors.border}
        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}
        transition-opacity duration-300
      `} />
      
      <CardContent className="relative p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colors.bg} ${colors.border} border`}>
              <div className={colors.accent}>
                {getTierIcon(tier.name)}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{tier.name}</h3>
              <p className="text-sm text-slate-400">Tier</p>
            </div>
          </div>
          
          {/* ROI Badge */}
          <Badge 
            variant="outline" 
            className={`
              ${colors.bg} ${colors.border} ${colors.accent} 
              font-semibold px-3 py-1 text-sm
              ${isSelected ? 'animate-pulse' : ''}
            `}
          >
            {Number(tier.roiPercent).toFixed(2)}%
          </Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Min Amount */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-400">
              <DollarSign className="h-4 w-4" />
              <span className="text-xs font-medium">MIN STAKE</span>
            </div>
            <p className="text-white font-semibold">
              {tier.minAmount.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">XNRT</p>
          </div>

          {/* Max Amount */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-400">
              <Target className="h-4 w-4" />
              <span className="text-xs font-medium">MAX STAKE</span>
            </div>
            <p className="text-white font-semibold">
              {tier.maxAmount.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">XNRT</p>
          </div>

          {/* Duration */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="h-4 w-4" />
              <span className="text-xs font-medium">DURATION</span>
            </div>
            <p className="text-white font-semibold">{tier.durationDays}</p>
            <p className="text-xs text-slate-500">Days</p>
          </div>

          {/* ROI */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs font-medium">RETURNS</span>
            </div>
            <p className={`font-semibold ${colors.accent}`}>
              {Number(tier.roiPercent).toFixed(2)}%
            </p>
            <p className="text-xs text-slate-500">Total ROI</p>
          </div>
        </div>

        {/* Progress bar for visual appeal */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Staking Power</span>
            <span>{Math.min(100, Math.round((Number(tier.roiPercent) / 10) * 10))}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full bg-gradient-to-r ${colors.gradient} transition-all duration-1000`}
              style={{ 
                width: `${Math.min(100, Math.round((Number(tier.roiPercent) / 10) * 10))}%`,
                background: `linear-gradient(90deg, ${colors.accent.replace('text-', '')} 0%, ${colors.accent.replace('text-', '')}80 100%)`
              }}
            />
          </div>
        </div>

        {/* Selection indicator */}
        {isSelected && (
          <div className={`
            flex items-center justify-center gap-2 mt-4 p-2 rounded-lg 
            ${colors.bg} ${colors.border} border ${colors.accent}
          `}>
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Selected</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StakingTierCard;