import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, Clock, Coins, Info } from "lucide-react";
import { formatDistanceToNow, addDays, format } from "date-fns";

interface StakingTier {
  id: number;
  name: string;
  duration: number;
  dailyRate: string;
  roiPercent: string;
  minAmount: string;
  maxAmount: string;
  description: string;
  isActive: boolean;
}

interface Stake {
  id: number;
  userId: number;
  tierId: number;
  amount: string;
  reward: string;
  startDate: string;
  endDate: string;
  status: string;
  claimed: boolean;
  claimedAt: string | null;
  tier: StakingTier;
}

export default function Staking() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTier, setSelectedTier] = useState<StakingTier | null>(null);
  const [amount, setAmount] = useState("");
  const [calculatedReward, setCalculatedReward] = useState("");

  // Fetch staking tiers
  const { data: tiers = [], isLoading: tiersLoading } = useQuery<StakingTier[]>({
    queryKey: ["/api/staking-tiers"]
  });

  // Fetch user's stakes
  const { data: stakes = [], isLoading: stakesLoading } = useQuery<Stake[]>({
    queryKey: ["/api/stakes"]
  });

  // Create stake mutation
  const createStakeMutation = useMutation({
    mutationFn: async (data: { tierId: number; amount: string }) => {
      const response = await fetch('/api/stake', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create stake');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stakes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      toast({
        title: "Stake Created",
        description: "Your stake has been created successfully.",
      });
      setSelectedTier(null);
      setAmount("");
      setCalculatedReward("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create stake",
        variant: "destructive",
      });
    }
  });

  // Calculate reward when amount or tier changes
  React.useEffect(() => {
    if (selectedTier && amount && parseFloat(amount) > 0) {
      const amountNum = parseFloat(amount);
      const dailyRate = parseFloat(selectedTier.dailyRate);
      const duration = selectedTier.duration;
      
      // ROI Formula: (amount/10000) × dailyRate × duration
      const reward = (amountNum / 10000) * dailyRate * duration;
      setCalculatedReward(reward.toFixed(2));
    } else {
      setCalculatedReward("");
    }
  }, [selectedTier, amount]);

  const handleStake = () => {
    if (!selectedTier || !amount) {
      toast({
        title: "Error",
        description: "Please select a tier and enter an amount",
        variant: "destructive",
      });
      return;
    }

    const amountNum = parseFloat(amount);
    const minAmount = parseFloat(selectedTier.minAmount);
    const maxAmount = parseFloat(selectedTier.maxAmount);

    if (amountNum < minAmount || amountNum > maxAmount) {
      toast({
        title: "Error",
        description: `Amount must be between ${minAmount.toLocaleString()} and ${maxAmount.toLocaleString()} XNRT`,
        variant: "destructive",
      });
      return;
    }

    createStakeMutation.mutate({
      tierId: selectedTier.id,
      amount: amount
    });
  };

  const getTierColor = (tierName: string) => {
    const colors: Record<string, string> = {
      'Elite': 'bg-purple-500',
      'Master': 'bg-indigo-500',
      'Legend': 'bg-blue-500',
      'Silver': 'bg-gray-400',
      'Gold': 'bg-yellow-500',
      'Platinum': 'bg-slate-600',
      'Diamond': 'bg-cyan-500',
      'Emerald': 'bg-emerald-500',
      'Ruby': 'bg-red-500',
      'Sapphire': 'bg-blue-600',
      'Mythic': 'bg-gradient-to-r from-purple-600 to-pink-600'
    };
    return colors[tierName] || 'bg-gray-500';
  };

  if (tiersLoading || stakesLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Staking Platform</h1>
        <p className="text-muted-foreground">Stake your XNRT tokens and earn rewards</p>
      </div>

      {/* Staking Tiers */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Available Staking Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiers.map((tier) => (
            <Card 
              key={tier.id} 
              className={`cursor-pointer transition-all ${
                selectedTier?.id === tier.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedTier(tier)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{tier.name}</CardTitle>
                  <Badge className={getTierColor(tier.name)}>
                    {tier.roiPercent}% ROI
                  </Badge>
                </div>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">{tier.duration} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Rate:</span>
                    <span className="font-medium">{tier.dailyRate} per 10K XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min Amount:</span>
                    <span className="font-medium">{parseFloat(tier.minAmount).toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Amount:</span>
                    <span className="font-medium">{parseFloat(tier.maxAmount).toLocaleString()} XNRT</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Staking Form */}
      {selectedTier && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Stake</CardTitle>
            <CardDescription>
              Staking in {selectedTier.name} tier for {selectedTier.duration} days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (XNRT)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder={`Min: ${parseFloat(selectedTier.minAmount).toLocaleString()}, Max: ${parseFloat(selectedTier.maxAmount).toLocaleString()}`}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min={selectedTier.minAmount}
                  max={selectedTier.maxAmount}
                />
              </div>
              
              {calculatedReward && (
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Staking Amount:</span>
                    <span className="font-medium">{parseFloat(amount).toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expected Reward:</span>
                    <span className="font-medium text-green-600">+{parseFloat(calculatedReward).toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Return:</span>
                    <span className="font-medium">{(parseFloat(amount) + parseFloat(calculatedReward)).toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">End Date:</span>
                    <span className="font-medium">{format(addDays(new Date(), selectedTier.duration), 'PPP')}</span>
                  </div>
                </div>
              )}

              <Button 
                onClick={handleStake}
                disabled={createStakeMutation.isPending || !amount}
                className="w-full"
              >
                {createStakeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Stake...
                  </>
                ) : (
                  <>
                    <Coins className="mr-2 h-4 w-4" />
                    Stake Now
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Stakes */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Your Active Stakes</h2>
        {stakes.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">You don't have any active stakes yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stakes.map((stake) => (
              <Card key={stake.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{stake.tier.name} Tier</CardTitle>
                      <CardDescription>
                        Started {formatDistanceToNow(new Date(stake.startDate), { addSuffix: true })}
                      </CardDescription>
                    </div>
                    <Badge variant={stake.status === 'active' ? 'default' : 'secondary'}>
                      {stake.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Amount Staked:</span>
                      <span className="font-medium">{parseFloat(stake.amount).toLocaleString()} XNRT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected Reward:</span>
                      <span className="font-medium text-green-600">+{parseFloat(stake.reward).toLocaleString()} XNRT</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">End Date:</span>
                      <span className="font-medium">{format(new Date(stake.endDate), 'PPP')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ROI:</span>
                      <span className="font-medium">{stake.tier.roiPercent}%</span>
                    </div>
                  </div>
                  
                  {stake.status === 'completed' && !stake.claimed && (
                    <Button className="w-full mt-4" variant="outline">
                      Claim Rewards
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}