import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import StakingTierCard from "@/components/StakingTierCard";
import { TierSelector } from "@/components/TierSelector";
import { triggerAchievementConfetti, triggerEpicConfetti } from "@/components/ConfettiAnimation";
import {
  DollarSign,
  Clock,
  Zap,
  TrendingUp,
  Target,
  Sparkles,
  Star,
  Crown,
  Gem,
} from "lucide-react";
import api from "../api";

interface StakingTier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount: number;
  maxAmount: number;
  created_at?: string;
  updated_at?: string;
}

interface Stake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  tierName: string;
  roiPercent: number;
  status: string;
  claimStatus: string;
}

const EnhancedStaking: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<StakingTier | null>(null);
  const [amount, setAmount] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch staking tiers
  const { data: tiersData, isLoading: tiersLoading } = useQuery({
    queryKey: ["/api/unified/staking-tiers"],
    queryFn: async () => {
      const response = await api.get("/api/unified/staking-tiers");
      return response.data;
    },
  });

  const tiers = tiersData?.data?.tiers || [];

  // Fetch user stakes
  const { data: stakesData, isLoading: stakesLoading } = useQuery({
    queryKey: ["/api/unified/staking"],
    queryFn: async () => {
      const response = await api.get("/api/unified/staking");
      return response.data;
    },
  });

  const stakes = stakesData?.data?.stakes || [];

  // Create stake mutation
  const createStakeMutation = useMutation({
    mutationFn: async (data: { planId: string; amount: number }) => {
      const response = await api.post("/api/unified/stake", data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Trigger confetti based on stake amount
      const isLargeStake = variables.amount >= 100000; // 100K XNRT or more
      if (isLargeStake) {
        triggerEpicConfetti();
      } else {
        triggerAchievementConfetti();
      }
      
      toast({
        title: "Success",
        description: "Stake created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/unified/staking"] });
      setAmount("");
      setSelectedTier(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to create stake",
        variant: "destructive",
      });
    },
  });

  // Claim stake mutation
  const claimStakeMutation = useMutation({
    mutationFn: async (stakeId: number) => {
      const response = await api.post(`/api/stake/claim/${stakeId}`);
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Stake claimed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/stakes"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to claim stake",
        variant: "destructive",
      });
    },
  });

  const handleStake = () => {
    if (!selectedTier || !amount) {
      toast({
        title: "Error",
        description: "Please select a tier and enter an amount",
        variant: "destructive",
      });
      return;
    }

    const stakeAmount = parseFloat(amount);
    if (stakeAmount < selectedTier.minAmount || stakeAmount > selectedTier.maxAmount) {
      toast({
        title: "Error",
        description: `Amount must be between ${selectedTier.minAmount.toLocaleString()} and ${selectedTier.maxAmount.toLocaleString()} XNRT`,
        variant: "destructive",
      });
      return;
    }

    createStakeMutation.mutate({
      planId: String(selectedTier.id),
      amount: stakeAmount,
    });
  };

  const handleClaim = (stakeId: number) => {
    claimStakeMutation.mutate(stakeId);
  };

  const calculatePreview = () => {
    if (!selectedTier || !amount) return null;
    
    const stakeAmount = parseFloat(amount);
    if (isNaN(stakeAmount)) return null;

    const profit = (stakeAmount * Number(selectedTier.roiPercent)) / 100;
    const total = stakeAmount + profit;

    return {
      profit,
      total,
    };
  };

  const preview = calculatePreview();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      
      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-10">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />
            <Sparkles className="h-5 w-5 text-purple-400 animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-purple-400 to-transparent" />
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
          </div>
          
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Decentralized Staking
          </h1>
          
          <p className="text-xl text-slate-300 max-w-4xl mx-auto leading-relaxed">
            Enter the future of{" "}
            <span className="text-blue-400 font-semibold">decentralized staking</span>. 
            Lock your XNRT tokens (100 USDT = 10,000 XNRT) in our{" "}
            <span className="text-purple-400 font-semibold">quantum-secured vaults</span>{" "}
            and earn rewards through our advanced yield optimization protocols.
          </p>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="stake" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-800/50 border-slate-700">
            <TabsTrigger 
              value="stake" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-600/20 data-[state=active]:text-blue-300"
            >
              <DollarSign className="h-4 w-4" />
              Stake Tokens
            </TabsTrigger>
            <TabsTrigger 
              value="active" 
              className="flex items-center gap-2 data-[state=active]:bg-blue-600/20 data-[state=active]:text-blue-300"
            >
              <TrendingUp className="h-4 w-4" />
              Active Stakes
            </TabsTrigger>
          </TabsList>

          {/* Stake Tokens Tab */}
          <TabsContent value="stake" className="space-y-8">
            {/* Navigation to Staking Plans */}
            <Card className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-700/30">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold text-white mb-2">New Card-Based Staking Interface</h3>
                <p className="text-slate-300 mb-4">Experience our enhanced staking plans with detailed cards and better selection</p>
                <Button 
                  onClick={() => window.location.href = '/staking-plans'}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Star className="h-4 w-4 mr-2" />
                  Try New Staking Plans
                </Button>
              </CardContent>
            </Card>

            {/* Tier Selector */}
            <TierSelector 
              tiers={tiers}
              selectedTier={selectedTier}
              onSelectTier={setSelectedTier}
            />

            {/* Staking Form */}
            {selectedTier && (
              <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
                <CardHeader>
                  <CardTitle className="text-2xl text-white flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-600/20 border border-blue-400/30">
                      <Target className="h-5 w-5 text-blue-400" />
                    </div>
                    Stake in {selectedTier.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Amount Input */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-300">
                        Amount (XNRT)
                      </label>
                      <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder={`Min: ${selectedTier.minAmount.toLocaleString()}`}
                        className="bg-slate-800/50 border-slate-600 text-white"
                      />
                      <p className="text-xs text-slate-400">
                        Range: {selectedTier.minAmount.toLocaleString()} - {selectedTier.maxAmount.toLocaleString()} XNRT
                      </p>
                    </div>

                    {/* Preview */}
                    {preview && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-medium text-slate-300">Preview</h4>
                        <div className="space-y-2 p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Stake Amount:</span>
                            <span className="text-white">{parseFloat(amount).toLocaleString()} XNRT</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Profit:</span>
                            <span className="text-green-400">+{preview.profit.toLocaleString()} XNRT</span>
                          </div>
                          <div className="flex justify-between text-sm font-semibold pt-2 border-t border-slate-700">
                            <span className="text-slate-300">Total Return:</span>
                            <span className="text-blue-400">{preview.total.toLocaleString()} XNRT</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={handleStake}
                    disabled={createStakeMutation.isPending || !amount}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  >
                    {createStakeMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Creating Stake...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        Create Stake
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Active Stakes Tab */}
          <TabsContent value="active" className="space-y-6">
            {stakes.length === 0 ? (
              <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No Active Stakes</h3>
                  <p className="text-slate-400">Start staking to see your positions here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stakes.map((stake: Stake) => (
                  <Card key={stake.id} className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{stake.tierName}</h3>
                          <p className="text-sm text-slate-400">
                            {stake.amount.toLocaleString()} XNRT
                          </p>
                        </div>
                        <Badge variant={stake.status === 'active' ? 'default' : 'secondary'}>
                          {stake.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">ROI:</span>
                          <span className="text-green-400">{stake.roiPercent}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">End Date:</span>
                          <span className="text-white">
                            {new Date(stake.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {stake.claimStatus === 'claimable' && (
                        <Button 
                          onClick={() => handleClaim(stake.id)}
                          disabled={claimStakeMutation.isPending}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          {claimStakeMutation.isPending ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                              Claiming...
                            </>
                          ) : (
                            <>
                              <Zap className="h-4 w-4 mr-2" />
                              Claim Stake
                            </>
                          )}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EnhancedStaking;