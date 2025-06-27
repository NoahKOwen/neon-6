import React, { useState, useEffect } from "react";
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
  Calculator,
  ChartBar,
} from "lucide-react";
import api from "../api";

interface StakingTier {
  name: string;
  min: number;
  max: number;
  duration: number;
  roi: number;
}

interface StakeCalculation {
  amount: number;
  tier: string;
  roi: number;
  duration: number;
  profit: number;
  total: number;
}

const StakingApp: React.FC = () => {
  const [amount, setAmount] = useState<string>("");
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [calculation, setCalculation] = useState<StakeCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Fetch available tiers on component mount
  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const response = await api.get("/api/tiers");
        if (response.data.success) {
          setTiers(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch tiers:", error);
        toast({
          title: "Error",
          description: "Failed to load staking tiers",
          variant: "destructive",
        });
      }
    };

    fetchTiers();
  }, [toast]);

  // Live calculation when amount changes
  useEffect(() => {
    if (amount && parseFloat(amount) > 0) {
      const debounceTimer = setTimeout(() => {
        calculateStake();
      }, 500);

      return () => clearTimeout(debounceTimer);
    } else {
      setCalculation(null);
    }
  }, [amount]);

  const calculateStake = async () => {
    if (!amount || parseFloat(amount) <= 0) return;

    setIsLoading(true);
    try {
      const response = await api.post("/api/stake", {
        amount: parseFloat(amount),
      });

      if (response.data.success) {
        setCalculation(response.data.data);
      }
    } catch (error: any) {
      console.error("Calculation error:", error);
      setCalculation(null);
      toast({
        title: "Calculation Error",
        description: error.response?.data?.error || "Failed to calculate stake returns",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const submitStake = async () => {
    if (!calculation) {
      toast({
        title: "Error",
        description: "Please enter an amount to calculate stake first",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/api/submit-stake", {
        amount: calculation.amount,
      });

      if (response.data.success) {
        toast({
          title: "Success",
          description: "Stake submitted successfully!",
        });
        setAmount("");
        setCalculation(null);
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast({
        title: "Submission Error",
        description: error.response?.data?.error || "Failed to submit stake",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
      
      <div className="relative z-10 container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />
            <Sparkles className="h-5 w-5 text-purple-400 animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-purple-400 to-transparent" />
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
          </div>
          
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            XNRT Staking Calculator
          </h1>
          
          <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Enter your XNRT token amount to see instant calculations and submit your stake
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Main Staking Interface */}
          <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-2xl text-white flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-600/20 border border-blue-400/30">
                  <Calculator className="h-5 w-5 text-blue-400" />
                </div>
                Stake XNRT Tokens
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Amount Input */}
              <div className="space-y-4">
                <label className="text-lg font-medium text-slate-300">
                  Amount (XNRT)
                </label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter XNRT amount to stake"
                  className="text-xl py-6 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              {/* Live Calculation Preview */}
              {isLoading && (
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                      <span className="ml-3 text-slate-300">Calculating...</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {calculation && !isLoading && (
                <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-green-400/30">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-3">
                      <ChartBar className="h-5 w-5 text-green-400" />
                      Calculation Results
                      <Badge className="bg-green-600/20 text-green-300 border-green-400/30">
                        {calculation.tier}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Stake Amount */}
                      <div className="text-center p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                        <div className="flex items-center justify-center mb-2">
                          <DollarSign className="h-5 w-5 text-blue-400" />
                        </div>
                        <div className="text-sm text-slate-400">Stake Amount</div>
                        <div className="text-xl font-bold text-white">
                          {formatNumber(calculation.amount)}
                        </div>
                        <div className="text-xs text-slate-500">XNRT</div>
                      </div>

                      {/* ROI Percentage */}
                      <div className="text-center p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                        <div className="flex items-center justify-center mb-2">
                          <TrendingUp className="h-5 w-5 text-green-400" />
                        </div>
                        <div className="text-sm text-slate-400">ROI</div>
                        <div className="text-xl font-bold text-green-400">
                          {calculation.roi.toFixed(1)}%
                        </div>
                        <div className="text-xs text-slate-500">Return</div>
                      </div>

                      {/* Duration */}
                      <div className="text-center p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                        <div className="flex items-center justify-center mb-2">
                          <Clock className="h-5 w-5 text-purple-400" />
                        </div>
                        <div className="text-sm text-slate-400">Duration</div>
                        <div className="text-xl font-bold text-white">
                          {calculation.duration}
                        </div>
                        <div className="text-xs text-slate-500">Days</div>
                      </div>

                      {/* Profit */}
                      <div className="text-center p-4 rounded-lg bg-slate-800/30 border border-slate-700">
                        <div className="flex items-center justify-center mb-2">
                          <Target className="h-5 w-5 text-yellow-400" />
                        </div>
                        <div className="text-sm text-slate-400">Profit</div>
                        <div className="text-xl font-bold text-yellow-400">
                          +{formatNumber(Math.round(calculation.profit))}
                        </div>
                        <div className="text-xs text-slate-500">XNRT</div>
                      </div>
                    </div>

                    {/* Total Return */}
                    <div className="mt-6 p-6 rounded-lg bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-400/30">
                      <div className="text-center">
                        <div className="text-sm text-slate-400 mb-2">Total Return</div>
                        <div className="text-3xl font-bold text-blue-400">
                          {formatNumber(Math.round(calculation.total))} XNRT
                        </div>
                        <div className="text-sm text-slate-300 mt-2">
                          You'll receive {formatNumber(Math.round(calculation.profit))} XNRT profit after {calculation.duration} days
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <Button 
                      onClick={submitStake}
                      disabled={isSubmitting}
                      className="w-full py-6 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3" />
                          Submitting Stake...
                        </>
                      ) : (
                        <>
                          <Zap className="h-5 w-5 mr-3" />
                          Stake Tokens
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>

          {/* Available Tiers Display */}
          <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-xl text-white">Available Staking Tiers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {tiers.map((tier, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg bg-slate-800/30 border border-slate-700 hover:border-slate-600 transition-colors"
                  >
                    <div className="text-center">
                      <h3 className="font-semibold text-white mb-2">{tier.name}</h3>
                      <div className="space-y-1 text-sm">
                        <div className="text-slate-400">
                          {formatNumber(tier.min)} - {formatNumber(tier.max)} XNRT
                        </div>
                        <div className="text-green-400 font-semibold">
                          {tier.roi.toFixed(1)}% ROI
                        </div>
                        <div className="text-slate-400">
                          {tier.duration} days
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StakingApp;