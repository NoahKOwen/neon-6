import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  DollarSign,
  Clock,
  Zap,
  TrendingUp,
  Target,
  Sparkles,
} from "lucide-react";
import api from "../api";

interface StakingTier {
  id: number;
  name: string;
  duration_days: number;
  roi_percent: number;
  min_amount: number;
  max_amount: number;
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

const StakePage: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<StakingTier | null>(null);
  const [amount, setAmount] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch staking tiers
  const { data: tiers = [], isLoading: tiersLoading } = useQuery({
    queryKey: ["/api/staking-tiers"],
    queryFn: async () => {
      const response = await api.get("/api/staking-tiers");
      console.log("Staking tiers response:", response.data);
      // Ensure we return an array
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  // Fetch user stakes
  const { data: stakes = [], isLoading: stakesLoading } = useQuery({
    queryKey: ["/api/stakes"],
    queryFn: async () => {
      const response = await api.get("/api/stakes");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  // Create stake mutation
  const createStakeMutation = useMutation({
    mutationFn: async (data: { tierId: number; amount: number }) => {
      const response = await api.post("/api/stake", data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Stake created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/stakes"] });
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
    if (stakeAmount < selectedTier.min_amount || stakeAmount > selectedTier.max_amount) {
      toast({
        title: "Error",
        description: `Amount must be between ${selectedTier.min_amount.toLocaleString()} and ${selectedTier.max_amount.toLocaleString()} XNRT`,
        variant: "destructive",
      });
      return;
    }

    createStakeMutation.mutate({
      tierId: selectedTier.id,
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

    const profit = (stakeAmount * selectedTier.roi_percent) / 100;
    const total = stakeAmount + profit;

    return {
      profit,
      total,
    };
  };

  const preview = calculatePreview();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 p-6 relative overflow-hidden">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(34, 211, 238, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34, 211, 238, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        ></div>
      </div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 relative">
          {/* Background Effects */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute top-10 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse animation-delay-700"></div>
          </div>
          
          <div className="relative z-10">
            <h1 className="text-6xl font-bold mb-4 relative">
              <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-shimmer">
                STAKING PROTOCOL
              </span>
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400/20 via-purple-500/20 to-pink-500/20 blur-lg -z-10"></div>
            </h1>
            
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
              <Sparkles className="h-5 w-5 text-purple-400 animate-pulse animation-delay-300" />
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse animation-delay-700"></div>
            </div>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Enter the future of{" "}
              <span className="text-cyan-400 font-semibold">decentralized staking</span>. 
              Lock your XNRT tokens in our{" "}
              <span className="text-purple-400 font-semibold">quantum-secured vaults</span>{" "}
              and earn rewards through our advanced yield optimization protocols.
            </p>
          </div>
        </div>

        <Tabs defaultValue="stake" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="stake" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Stake Tokens
            </TabsTrigger>
            <TabsTrigger value="active" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Active Stakes
            </TabsTrigger>
          </TabsList>

          {/* Stake Tokens Tab */}
          <TabsContent value="stake" className="space-y-8">
            {/* Staking Tiers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tiers.map((tier: StakingTier, index: number) => (
                <div
                  key={tier.id}
                  className={`group relative cursor-pointer transition-all duration-500 hover:scale-105 ${
                    selectedTier?.id === tier.id ? "scale-105" : ""
                  }`}
                  onClick={() => setSelectedTier(tier)}
                >
                  {/* Animated Border Gradient */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                  
                  {/* Main Card */}
                  <div
                    className={`relative bg-gradient-to-br ${
                      index % 3 === 0 
                        ? "from-slate-900/90 via-purple-900/50 to-slate-900/90" 
                        : index % 3 === 1 
                        ? "from-slate-900/90 via-blue-900/50 to-slate-900/90"
                        : "from-slate-900/90 via-emerald-900/50 to-slate-900/90"
                    } backdrop-blur-xl border border-white/20 rounded-2xl p-6 h-full shadow-2xl hover:shadow-cyan-500/25 transition-all duration-500 ${
                      selectedTier?.id === tier.id 
                        ? "ring-2 ring-cyan-400/50 shadow-cyan-400/50" 
                        : ""
                    }`}
                  >
                    {/* Holographic Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-2xl pointer-events-none"></div>
                    
                    {/* Header Section */}
                    <div className="relative z-10 mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full animate-pulse ${
                            index % 3 === 0 
                              ? "bg-purple-400 shadow-lg shadow-purple-400/50" 
                              : index % 3 === 1 
                              ? "bg-cyan-400 shadow-lg shadow-cyan-400/50"
                              : "bg-emerald-400 shadow-lg shadow-emerald-400/50"
                          }`}></div>
                          <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                            {tier.name}
                          </h3>
                        </div>
                        
                        {/* ROI Badge with Neon Effect */}
                        <div className={`relative px-3 py-1 rounded-full border ${
                          index % 3 === 0 
                            ? "border-purple-400/50 bg-purple-500/20 text-purple-300" 
                            : index % 3 === 1 
                            ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-300"
                            : "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                        } font-semibold text-sm backdrop-blur-sm`}>
                          <div className={`absolute inset-0 rounded-full blur-sm ${
                            index % 3 === 0 
                              ? "bg-purple-400/30" 
                              : index % 3 === 1 
                              ? "bg-cyan-400/30"
                              : "bg-emerald-400/30"
                          }`}></div>
                          <span className="relative z-10">{tier.roi_percent.toFixed(2)}% ROI</span>
                        </div>
                      </div>

                      {/* Tier Level Indicator */}
                      <div className="flex items-center gap-2 mb-4">
                        {[...Array(index + 1)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-8 rounded-full ${
                              index % 3 === 0 
                                ? "bg-gradient-to-t from-purple-600 to-purple-400" 
                                : index % 3 === 1 
                                ? "bg-gradient-to-t from-cyan-600 to-cyan-400"
                                : "bg-gradient-to-t from-emerald-600 to-emerald-400"
                            } shadow-lg`}
                          ></div>
                        ))}
                        <span className="text-xs text-gray-400 ml-2 font-medium">
                          TIER {index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Stats Section */}
                    <div className="relative z-10 space-y-4 mb-6">
                      {/* Amount Range */}
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                        <div className={`p-2 rounded-lg ${
                          index % 3 === 0 
                            ? "bg-purple-500/20 text-purple-300" 
                            : index % 3 === 1 
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}>
                          <DollarSign className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-400 font-medium">STAKE RANGE</div>
                          <div className="text-white font-semibold">
                            {tier.min_amount.toLocaleString()} - {tier.max_amount.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">XNRT</div>
                        </div>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                        <div className={`p-2 rounded-lg ${
                          index % 3 === 0 
                            ? "bg-purple-500/20 text-purple-300" 
                            : index % 3 === 1 
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}>
                          <Clock className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-400 font-medium">LOCK PERIOD</div>
                          <div className="text-white font-semibold">{tier.duration_days} Days</div>
                          <div className="text-xs text-gray-500">Duration</div>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar Animation */}
                    <div className="relative z-10 mb-4">
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            index % 3 === 0 
                              ? "bg-gradient-to-r from-purple-600 to-purple-400" 
                              : index % 3 === 1 
                              ? "bg-gradient-to-r from-cyan-600 to-cyan-400"
                              : "bg-gradient-to-r from-emerald-600 to-emerald-400"
                          }`}
                          style={{ width: `${30 + (index * 25)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Minimum Risk</span>
                        <span>Maximum Yield</span>
                      </div>
                    </div>

                    {/* Selection Indicator */}
                    {selectedTier?.id === tier.id && (
                      <div className="absolute top-4 right-4 z-20">
                        <div className="relative">
                          <div className="absolute inset-0 bg-cyan-400 rounded-full blur-lg opacity-50 animate-pulse"></div>
                          <Target className="h-6 w-6 text-cyan-300 relative z-10" />
                        </div>
                      </div>
                    )}

                    {/* Hover Effect Particles */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-ping"></div>
                      <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-cyan-400 rounded-full animate-ping animation-delay-300"></div>
                      <div className="absolute bottom-1/4 left-1/2 w-1 h-1 bg-purple-400 rounded-full animate-ping animation-delay-700"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Create New Stake Section */}
            {selectedTier && (
              <Card className="border-0 shadow-xl bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <Zap className="h-6 w-6 text-blue-600" />
                    Create New Stake
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Amount (XNRT)
                    </label>
                    <Input
                      type="number"
                      placeholder="Enter amount to stake"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="text-lg h-12"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Min: {selectedTier.min_amount.toLocaleString()} XNRT | Max: {selectedTier.max_amount.toLocaleString()} XNRT
                    </p>
                  </div>

                  {preview && (
                    <Card className="bg-blue-50 border-blue-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-blue-900">
                          <TrendingUp className="h-5 w-5" />
                          ROI Preview
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-blue-700">Total Return</span>
                          <span className="text-2xl font-bold text-blue-900">
                            {preview.total.toLocaleString()} XNRT
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-green-700">Profit</span>
                          <span className="text-xl font-semibold text-green-600">
                            +{preview.profit.toLocaleString()} XNRT
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Button
                    onClick={handleStake}
                    disabled={createStakeMutation.isPending || !amount}
                    className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    <Sparkles className="h-5 w-5 mr-2" />
                    {createStakeMutation.isPending ? "Creating Stake..." : "Stake Tokens"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Active Stakes Tab */}
          <TabsContent value="active" className="space-y-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="h-6 w-6 text-green-600" />
              <h2 className="text-2xl font-bold text-gray-900">Your Active Stakes</h2>
            </div>

            {stakes.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Stakes</h3>
                  <p className="text-gray-600">Start staking to see your positions here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {stakes.map((stake: any) => (
                  <Card key={stake.id} className="border-0 shadow-lg">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl text-gray-900">
                            {stake.tierName || "Staking Position"}
                          </CardTitle>
                          <p className="text-gray-600 mt-1">
                            {stake.amount?.toLocaleString() || 0} XNRT • {stake.roiPercent || 0}% ROI
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge
                            variant={
                              stake.status === "active" ? "default" :
                              stake.status === "matured" ? "secondary" :
                              stake.status === "completed" ? "outline" : "secondary"
                            }
                            className={
                              stake.status === "matured" ? "bg-yellow-100 text-yellow-700" :
                              stake.status === "completed" ? "bg-green-100 text-green-700" : ""
                            }
                          >
                            {stake.status}
                          </Badge>
                          <p className="text-sm text-gray-500 mt-1">
                            Ends: {new Date(stake.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-600">Expected Profit</p>
                          <p className="text-lg font-semibold text-green-600">
                            +{((stake.amount * (stake.roiPercent || 0)) / 100).toLocaleString()} XNRT
                          </p>
                        </div>
                        {stake.claimStatus === "available" && (
                          <Button
                            onClick={() => handleClaim(stake.id)}
                            disabled={claimStakeMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {claimStakeMutation.isPending ? "Claiming..." : "Claim Rewards"}
                          </Button>
                        )}
                      </div>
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

export default StakePage;