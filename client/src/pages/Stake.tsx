// ✅ Updated Stake.tsx with Live ROI Integration
import React, { useEffect, useState } from "react";
import API from "../api";
// Radix UI components
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// Lucide React icons
import { DollarSign, Clock, Zap, TrendingUp, Target, Sparkles } from "lucide-react";


// Calculate ROI utility function
const calculateROI = (amount: number, roiPercent: number, durationDays: number) => {
  const dailyEarning = (amount * roiPercent / 100) / durationDays;
  const earningsAtMaturity = amount * roiPercent / 100;
  return {
    dailyEarning,
    earningsAtMaturity,
    totalReturn: amount + earningsAtMaturity,
    netReceived: amount + earningsAtMaturity,
    roiPercent,
  };
};

interface StakingTier {
  id: number;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  roiPercent: number;
}

interface Stake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  tier: StakingTier;
}

const Stake: React.FC = () => {
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [selectedTierId, setSelectedTierId] = useState<number | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [roiPreview, setRoiPreview] = useState<{
    dailyEarning: number;
    earningsAtMaturity: number;
    totalReturn: number;
    netReceived: number;
    roiPercent: number;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch tiers first (public endpoint)
        const tiersRes = await API.get("/staking/tiers");
        setTiers(tiersRes.data);

        // Fetch user stakes (protected endpoint)
        try {
          const stakesRes = await API.get("/staking");
          setStakes(stakesRes.data);
        } catch (stakesError) {
          console.log("User stakes not accessible, continuing with tiers only");
          setStakes([]);
        }
      } catch (err) {
        console.error("Failed to load staking tiers:", err);
        setMessage("❌ Failed to load staking data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const selectedTier = tiers.find((tier) => tier.id === selectedTierId);
    if (!selectedTier || amount <= 0) {
      setRoiPreview(null);
      return;
    }

    const result = calculateROI(amount, Number(selectedTier.roiPercent), selectedTier.durationDays);
    setRoiPreview(result);
  }, [amount, selectedTierId, tiers]);

  const handleStake = async () => {
    if (!selectedTierId || amount <= 0) {
      setMessage("⚠️ Please select a tier and enter a valid amount.");
      return;
    }
    const selectedTier = tiers.find((t) => t.id === selectedTierId);
    if (!selectedTier) return;

    if (amount < selectedTier.minAmount) {
      setMessage(
        `Minimum for ${selectedTier.name}: ${selectedTier.minAmount.toLocaleString()} XNRT`,
      );
      return;
    }
    if (amount > selectedTier.maxAmount) {
      setMessage(
        `Maximum for ${selectedTier.name}: ${selectedTier.maxAmount.toLocaleString()} XNRT`,
      );
      return;
    }

    try {
      await API.post("/staking", {
        tierId: selectedTierId,
        amount,
      });
      setMessage("✅ Stake created successfully.");
      setSelectedTierId(null);
      setAmount(0);
      setRoiPreview(null);
      const stakesRes = await API.get("/staking");
      setStakes(stakesRes.data);
    } catch (err: any) {
      console.error(err);
      setMessage(err.response?.data?.error || "❌ Failed to create stake.");
    }
  };

  const selectedTier = tiers.find((tier) => tier.id === selectedTierId);
  const isAmountValid =
    selectedTier &&
    amount >= selectedTier.minAmount &&
    amount <= selectedTier.maxAmount;

  if (loading) {
    return (
      <div className="p-4 text-center text-lg text-gray-600">
        Loading staking data...
      </div>
    );
  }

  return (
    <div className="page-container py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="page-header">
          <h1 className="page-title">
            <Sparkles className="inline-block w-10 h-10 mr-3" />
            Staking Platform
          </h1>
          <p className="page-subtitle">
            Maximize your XNRT rewards with our flexible staking tiers. Choose the perfect plan for your investment strategy.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <Tabs defaultValue="stake" className="space-y-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="stake" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Stake Tokens
              </TabsTrigger>
              <TabsTrigger value="active" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Active Stakes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="stake" className="space-y-8">
              {/* Staking Tiers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tiers.map((tier) => (
                  <Card
                    key={tier.id}
                    className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 ${
                      selectedTierId === tier.id
                        ? "ring-2 ring-blue-500 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50"
                        : "hover:shadow-md"
                    }`}
                    onClick={() => setSelectedTierId(tier.id)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-bold text-gray-800">
                          {tier.name}
                        </CardTitle>
                        <Badge variant="secondary" className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                          {Number(tier.roiPercent).toFixed(1)}% ROI
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm">
                          {tier.minAmount ? tier.minAmount.toLocaleString() : 'No limit'} - {tier.maxAmount ? tier.maxAmount.toLocaleString() : 'No limit'} XNRT
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">{tier.durationDays} days duration</span>
                      </div>
                      {selectedTierId === tier.id && (
                        <div className="pt-2 border-t">
                          <Badge variant="outline" className="text-blue-600 border-blue-600">
                            Selected
                          </Badge>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Stake Creation */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-blue-600" />
                    Create New Stake
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Amount (XNRT)
                    </label>
                    <Input
                      type="number"
                      value={amount || ""}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      placeholder="Enter amount to stake"
                      className="text-lg"
                    />
                  </div>

                  {roiPreview && (
                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                      <CardContent className="pt-4">
                        <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          ROI Preview
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-blue-600">Total Return</p>
                            <p className="font-bold text-lg text-blue-800">
                              {(amount + roiPreview.earningsAtMaturity).toLocaleString()} XNRT
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-blue-600">Profit</p>
                            <p className="font-bold text-lg text-green-600">
                              +{roiPreview.earningsAtMaturity.toLocaleString()} XNRT
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Button
                    onClick={handleStake}
                    disabled={!isAmountValid}
                    className="w-full btn-primary text-lg py-6"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Stake Tokens
                  </Button>

                  {message && (
                    <div className={`p-4 rounded-lg ${
                      message.includes("❌") ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"
                    }`}>
                      {message}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="active" className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Your Active Stakes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stakes.length === 0 ? (
                    <div className="text-center py-12">
                      <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">No active stakes found</p>
                      <p className="text-gray-400">Start staking to see your investments here</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {stakes.map((stake) => {
                        const roi = (stake.amount * Number(stake.roiPercent || 0)) / 100;
                        return (
                          <Card key={stake.id} className="card-hover">
                            <CardContent className="pt-6">
                              <div className="flex justify-between items-start">
                                <div className="space-y-2">
                                  <h4 className="font-semibold text-lg">{stake.tier.name}</h4>
                                  <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <span className="flex items-center gap-1">
                                      <DollarSign className="w-3 h-3" />
                                      {stake.amount.toLocaleString()} XNRT
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <TrendingUp className="w-3 h-3" />
                                      {Number(stake.tier.roiPercent).toFixed(2)}% ROI
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                      Est. Profit: {roi.toFixed(2)} XNRT
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-right text-sm text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    Ends: {new Date(stake.endDate).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default Stake;