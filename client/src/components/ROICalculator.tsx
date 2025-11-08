import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, Wallet, Calendar, ArrowRight, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StakingTier {
  id: number;
  name: string;
  duration: number;
  dailyRate: string;
  roiPercent: string;
  minAmount: number;
  maxAmount: number;
  description?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface ROICalculatorProps {
  tiers: StakingTier[];
  onStakeClick?: (tier: StakingTier, amount: number) => void;
  className?: string;
}

export default function ROICalculator({ tiers, onStakeClick, className }: ROICalculatorProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [amount, setAmount] = useState<number>(10000);
  const [inputAmount, setInputAmount] = useState<string>('10000');
  const [selectedTier, setSelectedTier] = useState<StakingTier | null>(null);
  const [calculations, setCalculations] = useState({
    dailyReward: 0,
    totalReward: 0,
    finalAmount: 0,
    effectiveROI: 0,
    afterFees: 0
  });

  const PLATFORM_FEE = 0.0125; // 1.25%

  useEffect(() => {
    if (selectedTierId) {
      const tier = tiers.find(t => t.id.toString() === selectedTierId);
      setSelectedTier(tier || null);
    }
  }, [selectedTierId, tiers]);

  useEffect(() => {
    if (selectedTier && amount > 0) {
      const dailyRate = parseFloat(selectedTier.dailyRate);
      const duration = selectedTier.duration;
      
      // ROI Formula: (amount/10000) × dailyRate × duration
      const totalReward = (amount / 10000) * dailyRate * duration;
      const dailyReward = totalReward / duration;
      const finalAmount = amount + totalReward;
      const effectiveROI = (totalReward / amount) * 100;
      const afterFees = totalReward * (1 - PLATFORM_FEE);

      setCalculations({
        dailyReward,
        totalReward,
        finalAmount,
        effectiveROI,
        afterFees
      });
    } else {
      setCalculations({
        dailyReward: 0,
        totalReward: 0,
        finalAmount: 0,
        effectiveROI: 0,
        afterFees: 0
      });
    }
  }, [selectedTier, amount]);

  const handleAmountChange = (value: string) => {
    setInputAmount(value);
    const numValue = parseFloat(value) || 0;
    setAmount(numValue);
  };

  const handleSliderChange = (values: number[]) => {
    const value = values[0];
    setAmount(value);
    setInputAmount(value.toString());
  };

  const getTierColor = (tierName: string) => {
    const colors: Record<string, string> = {
      'Elite': 'text-purple-600 bg-purple-50',
      'Master': 'text-indigo-600 bg-indigo-50',
      'Legend': 'text-blue-600 bg-blue-50',
      'Silver': 'text-gray-600 bg-gray-50',
      'Gold': 'text-yellow-600 bg-yellow-50',
      'Platinum': 'text-slate-600 bg-slate-50',
      'Diamond': 'text-cyan-600 bg-cyan-50',
      'Emerald': 'text-emerald-600 bg-emerald-50',
      'Ruby': 'text-red-600 bg-red-50',
      'Sapphire': 'text-blue-700 bg-blue-100',
      'Mythic': 'text-purple-700 bg-purple-100'
    };
    return colors[tierName] || 'text-gray-600 bg-gray-50';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Calculator Input */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Calculate Your Returns
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tier Selection */}
          <div className="space-y-2">
            <Label htmlFor="tier">Select Staking Tier</Label>
            <Select value={selectedTierId} onValueChange={setSelectedTierId}>
              <SelectTrigger id="tier">
                <SelectValue placeholder="Choose a staking tier" />
              </SelectTrigger>
              <SelectContent>
                {tiers.map((tier) => (
                  <SelectItem key={tier.id} value={tier.id.toString()}>
                    <div className="flex items-center justify-between w-full gap-4">
                      <span className="font-medium">{tier.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {tier.duration} days
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {tier.roiPercent}% ROI
                        </Badge>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Amount Input */}
          {selectedTier && (
            <>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="amount">Staking Amount (XNRT)</Label>
                  <span className="text-xs text-muted-foreground">
                    Min: {selectedTier.minAmount.toLocaleString()} | Max: {selectedTier.maxAmount.toLocaleString()}
                  </span>
                </div>
                <Input
                  id="amount"
                  type="number"
                  value={inputAmount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  min={selectedTier.minAmount}
                  max={selectedTier.maxAmount}
                  placeholder="Enter amount"
                />
              </div>

              {/* Amount Slider */}
              <div className="space-y-2">
                <Slider
                  value={[amount]}
                  onValueChange={handleSliderChange}
                  min={selectedTier.minAmount}
                  max={selectedTier.maxAmount}
                  step={1000}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{selectedTier.minAmount.toLocaleString()}</span>
                  <span className="font-medium">{amount.toLocaleString()} XNRT</span>
                  <span>{selectedTier.maxAmount.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Calculation Results */}
      {selectedTier && amount >= selectedTier.minAmount && amount <= selectedTier.maxAmount && (
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Projected Returns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tier Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className={cn("font-medium", getTierColor(selectedTier.name))}>
                    {selectedTier.name} Tier
                  </Badge>
                  <Badge variant="outline">
                    <Calendar className="h-3 w-3 mr-1" />
                    {selectedTier.duration} days
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Rate:</span>
                    <span className="font-medium">{selectedTier.dailyRate} per 10K XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total ROI:</span>
                    <span className="font-medium text-green-600">{selectedTier.roiPercent}%</span>
                  </div>
                </div>
              </div>

              {/* Returns Breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Daily Reward:</span>
                  <span className="font-medium">
                    {calculations.dailyReward.toFixed(2)} XNRT
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Reward:</span>
                  <span className="font-medium text-green-600">
                    +{calculations.totalReward.toFixed(2)} XNRT
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Platform Fee (1.25%):</span>
                  <span className="font-medium text-orange-600">
                    -{(calculations.totalReward * PLATFORM_FEE).toFixed(2)} XNRT
                  </span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Net Reward:</span>
                    <span className="font-medium">
                      {calculations.afterFees.toFixed(2)} XNRT
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Final Summary */}
            <div className="mt-6 p-4 bg-primary/5 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Final Amount After {selectedTier.duration} Days</div>
                  <div className="text-2xl font-bold text-primary">
                    {calculations.finalAmount.toFixed(2)} XNRT
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Effective ROI: {calculations.effectiveROI.toFixed(2)}%
                  </div>
                </div>
                <Wallet className="h-12 w-12 text-primary/20" />
              </div>
            </div>

            {/* Stake Button */}
            {onStakeClick && (
              <Button 
                onClick={() => onStakeClick(selectedTier, amount)}
                className="w-full mt-4"
                size="lg"
              >
                Stake {amount.toLocaleString()} XNRT
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info Note */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p>All calculations include a 1.25% platform fee on rewards. The displayed ROI percentages are before fees.</p>
              <p className="mt-2">Rewards are automatically added to your XNRT wallet upon stake maturity.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}