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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Staking Platform
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Maximize your XNRT rewards with our flexible staking tiers. Choose the perfect plan for
            your investment strategy.
          </p>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tiers.map((tier: StakingTier) => (
                <Card
                  key={tier.id}
                  className={`cursor-pointer transition-all duration-300 hover:shadow-xl border-2 ${
                    selectedTier?.id === tier.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                  onClick={() => setSelectedTier(tier)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl font-bold text-gray-900">
                        {tier.name}
                      </CardTitle>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        {tier.roi_percent.toFixed(2)}% ROI
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-sm">
                        {tier.min_amount.toLocaleString()} - {tier.max_amount.toLocaleString()} XNRT
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm">{tier.duration_days} days duration</span>
                    </div>
                  </CardContent>
                </Card>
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