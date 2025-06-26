import React, { useEffect, useState } from "react";
import API from "../api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  Clock,
  Zap,
  TrendingUp,
  Target,
  Sparkles,
} from "lucide-react";

interface StakingPlan {
  id: string;
  tier: string;
  name: string;
  durationDays: number;
  dailyRate: number;
  minXNRT: number;
  maxXNRT: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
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

// Calculate ROI using daily rate and duration
const calculateROI = (amount: number, dailyRate: number, days: number) => {
  const dailyEarning = (amount / 10000) * dailyRate;
  const earnings = dailyEarning * days;
  return {
    earnings,
    total: amount + earnings,
  };
};

const StakePage: React.FC = () => {
  const [plans, setPlans] = useState<StakingPlan[]>([]);
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [planId, setPlanId] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [message, setMessage] = useState<string>("");

  const fetchData = async () => {
    const plansRes = await API.get("/staking/plans");
    const stakeRes = await API.get("/staking");
    setPlans(plansRes.data);
    setStakes(stakeRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedPlan = plans.find((p) => p.id === planId);
  const roi = selectedPlan
    ? calculateROI(amount, selectedPlan.dailyRate, selectedPlan.durationDays)
    : null;

  const handleStake = async () => {
    if (!planId || !amount) return;
    try {
      const res = await API.post("/staking/positions", { planId, amount });
      setMessage(res.data.message);
      fetchData();
      setAmount(0);
      setPlanId(null);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "❌ Error staking");
    }
  };

  const handleClaim = async (id: number) => {
    try {
      const res = await API.post(`/staking/claim/${id}`);
      alert(res.data.message);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || "❌ Error claiming");
    }
  };

  return (
    <div className="p-6">
      <Tabs defaultValue="stake">
        <TabsList className="mb-4">
          <TabsTrigger value="stake">Stake</TabsTrigger>
          <TabsTrigger value="active">Active Stakes</TabsTrigger>
        </TabsList>

        <TabsContent value="stake">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => {
              // Calculate ROI percentage for display
              const roiPercent = ((plan.dailyRate * plan.durationDays) / 100).toFixed(2);
              
              return (
                <Card
                  key={plan.id}
                  onClick={() => setPlanId(plan.id)}
                  className={`cursor-pointer ${planId === plan.id ? "ring-2 ring-blue-500" : ""}`}
                >
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-gray-600">
                    <p>
                      <DollarSign className="inline w-4 h-4" /> {plan.minXNRT.toLocaleString()} -{" "}
                      {plan.maxXNRT.toLocaleString()} XNRT
                    </p>
                    <p>
                      <Clock className="inline w-4 h-4" /> {plan.durationDays}{" "}
                      days
                    </p>
                    <p>
                      <TrendingUp className="inline w-4 h-4" /> {roiPercent}%
                      ROI
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  <Zap className="inline w-5 h-5 mr-2" /> Create Stake
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                />
                {roi && (
                  <div className="text-green-700 text-sm">
                    ROI: {roi.earnings.toFixed(2)} XNRT | Total:{" "}
                    {roi.total.toFixed(2)} XNRT
                  </div>
                )}
                <Button onClick={handleStake} disabled={!planId || !amount}>
                  <Sparkles className="inline w-4 h-4 mr-1" />
                  Stake
                </Button>
                {message && <p className="text-sm text-blue-600">{message}</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="active">
          <div className="space-y-4">
            {stakes.map((stake) => {
              const isMature =
                new Date(stake.endDate) <= new Date() &&
                stake.status === "active" &&
                stake.claimStatus !== "claimed";

              return (
                <Card key={stake.id}>
                  <CardContent className="py-4 space-y-1 text-sm text-gray-700">
                    <p>{stake.tierName || 'Unknown Tier'}</p>
                    <p>Amount: {stake.amount.toLocaleString()} XNRT</p>
                    <p>Ends: {new Date(stake.endDate).toLocaleDateString()}</p>
                    <p>
                      Status: <Badge>{stake.status}</Badge> | Claim: <Badge>{stake.claimStatus}</Badge>
                    </p>
                    {isMature && (
                      <Button
                        onClick={() => handleClaim(stake.id)}
                        className="mt-2 bg-green-600 text-white"
                      >
                        Claim Reward
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StakePage;
