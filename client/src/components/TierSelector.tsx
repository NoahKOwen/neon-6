import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, TrendingUp, DollarSign } from 'lucide-react';

interface StakingTier {
  id: string | number;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  roiPercent: number;
  tier?: string;
}

interface TierSelectorProps {
  tiers: StakingTier[];
  selectedTier: StakingTier | null;
  onSelectTier: (tier: StakingTier) => void;
}

export function TierSelector({ tiers, selectedTier, onSelectTier }: TierSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white mb-4">Choose Your Staking Tier</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tiers.map((tier) => (
          <Card
            key={tier.id}
            className={`cursor-pointer transition-all duration-200 ${
              selectedTier?.id === tier.id
                ? 'bg-blue-600/20 border-blue-400 shadow-lg shadow-blue-500/20'
                : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800/80 hover:border-slate-600'
            }`}
            onClick={() => onSelectTier(tier)}
          >
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-white">{tier.name}</h4>
                  {tier.tier && (
                    <p className="text-xs text-slate-400">{tier.tier}</p>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs">
                  {tier.durationDays}d
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-3 w-3 text-green-400" />
                  <span className="text-slate-300">ROI:</span>
                  <span className="font-semibold text-green-400">
                    {typeof tier.roiPercent === 'number' ? tier.roiPercent.toFixed(2) : tier.roiPercent}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 text-blue-400" />
                  <span className="text-slate-300">Duration:</span>
                  <span className="text-blue-400">{tier.durationDays} days</span>
                </div>

                <div className="flex items-center gap-2">
                  <DollarSign className="h-3 w-3 text-purple-400" />
                  <span className="text-slate-300">Range:</span>
                  <span className="text-purple-400 text-xs">
                    {tier.minAmount.toLocaleString()} - {tier.maxAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {selectedTier?.id === tier.id && (
                <div className="mt-3 pt-3 border-t border-blue-400/30">
                  <p className="text-xs text-blue-300 font-medium">
                    ✓ Selected
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}