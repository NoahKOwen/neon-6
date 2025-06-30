import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, TrendingUp, DollarSign, Coins, Zap, Crown } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface StakingPlan {
  id: string;
  name: string;
  durationDays: number;
  dailyRate: number;
  minXNRT: number;
  maxXNRT: number;
  tier: string;
}

interface StakingPlansGridProps {
  plans: StakingPlan[];
}

const tierIcons = {
  'Elite': Zap,
  'Master': Crown,
  'Legend': TrendingUp,
  'Silver': Coins,
  'Gold': DollarSign,
  'Platinum': Crown,
  'Diamond': Crown,
  'Emerald': Crown,
  'Ruby': Crown,
  'Sapphire': Crown,
  'Mythic': Crown,
  'Enhanced Premium': Crown,
};

const tierColors = {
  'Elite': 'from-yellow-400 to-orange-500',
  'Master': 'from-blue-400 to-blue-600',
  'Legend': 'from-purple-400 to-purple-600',
  'Silver': 'from-gray-300 to-gray-500',
  'Gold': 'from-yellow-400 to-yellow-600',
  'Platinum': 'from-gray-400 to-gray-600',
  'Diamond': 'from-cyan-400 to-blue-500',
  'Emerald': 'from-green-400 to-green-600',
  'Ruby': 'from-red-400 to-red-600',
  'Sapphire': 'from-blue-500 to-indigo-600',
  'Mythic': 'from-purple-600 to-pink-600',
  'Enhanced Premium': 'from-indigo-400 to-purple-500',
};

export function StakingPlansGrid({ plans }: StakingPlansGridProps) {
  const [selectedPlan, setSelectedPlan] = useState<StakingPlan | null>(null);
  const [stakeAmount, setStakeAmount] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Calculate ROI percentage from daily rate
  const calculateROI = (plan: StakingPlan) => {
    const dailyRatePercent = (plan.dailyRate / 10) / 100; // Convert to percentage (dailyRate is stored as integer)
    const totalROI = dailyRatePercent * plan.durationDays * 100;
    return totalROI.toFixed(2);
  };

  // Calculate expected rewards
  const calculateRewards = (plan: StakingPlan, amount: number) => {
    const normalizedAmount = amount / 10000;
    const actualDailyRate = plan.dailyRate / 10;
    const totalReward = normalizedAmount * actualDailyRate * plan.durationDays;
    return Math.floor(totalReward);
  };

  const createStakeMutation = useMutation({
    mutationFn: async (data: { planId: string; amount: number }) => {
      const response = await apiRequest('POST', "/api/unified/stake", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Stake created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/unified/staking"] });
      setDialogOpen(false);
      setStakeAmount('');
      setSelectedPlan(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to create stake",
        variant: "destructive",
      });
    },
  });

  const handleStakeSubmit = () => {
    if (!selectedPlan || !stakeAmount) return;
    
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount < selectedPlan.minXNRT || amount > selectedPlan.maxXNRT) {
      toast({
        title: "Invalid Amount",
        description: `Amount must be between ${selectedPlan.minXNRT.toLocaleString()} and ${selectedPlan.maxXNRT.toLocaleString()} XNRT`,
        variant: "destructive",
      });
      return;
    }

    createStakeMutation.mutate({
      planId: selectedPlan.id,
      amount: amount,
    });
  };

  const openStakeDialog = (plan: StakingPlan) => {
    setSelectedPlan(plan);
    setDialogOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const IconComponent = tierIcons[plan.name as keyof typeof tierIcons] || Coins;
          const gradientColor = tierColors[plan.name as keyof typeof tierColors] || 'from-gray-400 to-gray-600';
          
          return (
            <Card 
              key={plan.id} 
              className="relative overflow-hidden border-slate-700 bg-slate-800/50 hover:bg-slate-800/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-blue-500/20"
            >
              {/* Gradient overlay */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradientColor}`} />
              
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <IconComponent className={`h-6 w-6 bg-gradient-to-r ${gradientColor} bg-clip-text text-transparent`} />
                  <Badge variant="secondary" className="text-xs">
                    {plan.durationDays} days
                  </Badge>
                </div>
                <CardTitle className="text-lg font-bold text-white">
                  {plan.name}
                </CardTitle>
                <p className="text-sm text-slate-400">{plan.tier}</p>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Daily Rate */}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Daily Rate:</span>
                  <span className="font-semibold text-blue-400">{plan.dailyRate}/10K</span>
                </div>

                {/* ROI */}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Total ROI:</span>
                  <span className="font-bold text-green-400">{calculateROI(plan)}%</span>
                </div>

                {/* Min/Max Range */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Min:</span>
                    <span className="text-xs text-slate-300">{plan.minXNRT.toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Max:</span>
                    <span className="text-xs text-slate-300">{plan.maxXNRT.toLocaleString()} XNRT</span>
                  </div>
                </div>

                {/* Stake Button */}
                <Button 
                  onClick={() => openStakeDialog(plan)}
                  className={`w-full bg-gradient-to-r ${gradientColor} hover:opacity-90 text-white font-semibold`}
                  disabled={createStakeMutation.isPending}
                >
                  Stake Now
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stake Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Stake in {selectedPlan?.name}
            </DialogTitle>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-6">
              {/* Plan Details */}
              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Duration:</span>
                    <div className="font-semibold flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {selectedPlan.durationDays} days
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Daily Rate:</span>
                    <div className="font-semibold text-blue-400">{selectedPlan.dailyRate}/10K</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Total ROI:</span>
                    <div className="font-semibold text-green-400">{calculateROI(selectedPlan)}%</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Range:</span>
                    <div className="font-semibold text-slate-200 text-xs">
                      {selectedPlan.minXNRT.toLocaleString()} - {selectedPlan.maxXNRT.toLocaleString()} XNRT
                    </div>
                  </div>
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">
                  Stake Amount (XNRT)
                </label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white"
                  min={selectedPlan.minXNRT}
                  max={selectedPlan.maxXNRT}
                />
              </div>

              {/* Expected Rewards */}
              {stakeAmount && !isNaN(parseFloat(stakeAmount)) && (
                <div className="p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-lg border border-blue-700/30">
                  <div className="text-sm text-slate-300 mb-1">Expected Rewards:</div>
                  <div className="text-lg font-bold text-green-400">
                    {calculateRewards(selectedPlan, parseFloat(stakeAmount)).toLocaleString()} XNRT
                  </div>
                  <div className="text-xs text-slate-400">
                    Total Return: {(parseFloat(stakeAmount) + calculateRewards(selectedPlan, parseFloat(stakeAmount))).toLocaleString()} XNRT
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleStakeSubmit}
                  disabled={createStakeMutation.isPending || !stakeAmount}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {createStakeMutation.isPending ? "Creating..." : "Create Stake"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}