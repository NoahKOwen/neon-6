
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingUp, AlertCircle } from 'lucide-react';
import { StakingPlan, calculateROI } from '../services/stakingPlanService';
import { useCreateStakingPosition } from '../hooks/useStakingPlans';

interface StakingFormProps {
  selectedPlan: StakingPlan | null;
  userBalance: number;
  onSuccess?: () => void;
}

const StakingForm: React.FC<StakingFormProps> = ({ selectedPlan, userBalance, onSuccess }) => {
  const [amount, setAmount] = useState<number>(0);
  const [roiPreview, setRoiPreview] = useState<number | null>(null);
  const [message, setMessage] = useState<string>("");

  const createPositionMutation = useCreateStakingPosition();

  useEffect(() => {
    if (!selectedPlan || amount <= 0) {
      setRoiPreview(null);
      return;
    }

    const roi = calculateROI(amount, selectedPlan.dailyRate, selectedPlan.durationDays);
    setRoiPreview(roi);
  }, [amount, selectedPlan]);

  const handleStake = async () => {
    if (!selectedPlan || amount <= 0) {
      setMessage("⚠️ Please select a plan and enter a valid amount.");
      return;
    }

    if (amount < selectedPlan.minXNRT) {
      setMessage(`Minimum for ${selectedPlan.name}: ${selectedPlan.minXNRT.toLocaleString()} XNRT`);
      return;
    }

    if (amount > selectedPlan.maxXNRT) {
      setMessage(`Maximum for ${selectedPlan.name}: ${selectedPlan.maxXNRT.toLocaleString()} XNRT`);
      return;
    }

    if (amount > userBalance) {
      setMessage("❌ Insufficient XNRT balance.");
      return;
    }

    try {
      await createPositionMutation.mutateAsync({
        planId: selectedPlan.id,
        amount,
      });
      
      setMessage("✅ Staking position created successfully.");
      setAmount(0);
      setRoiPreview(null);
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      setMessage(err.response?.data?.message || "❌ Failed to create staking position.");
    }
  };

  const isAmountValid = selectedPlan && 
    amount >= selectedPlan.minXNRT && 
    amount <= selectedPlan.maxXNRT && 
    amount <= userBalance;

  if (!selectedPlan) {
    return (
      <Card className="glass-card">
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Select a staking plan to continue</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-600" />
          Stake {selectedPlan.name}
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
            min={selectedPlan.minXNRT}
            max={Math.min(selectedPlan.maxXNRT, userBalance)}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Min: {selectedPlan.minXNRT.toLocaleString()} XNRT</span>
            <span>Max: {selectedPlan.maxXNRT.toLocaleString()} XNRT</span>
          </div>
          <div className="text-xs text-gray-500">
            Your balance: {userBalance.toLocaleString()} XNRT
          </div>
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
                    {(amount + roiPreview).toLocaleString()} XNRT
                  </p>
                </div>
                <div>
                  <p className="text-sm text-blue-600">Profit</p>
                  <p className="font-bold text-lg text-green-600">
                    +{roiPreview.toLocaleString()} XNRT
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <p className="text-xs text-blue-600">
                  Daily earning: ~{(roiPreview / selectedPlan.durationDays).toFixed(2)} XNRT
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <Button
          onClick={handleStake}
          disabled={!isAmountValid || createPositionMutation.isPending}
          className="w-full btn-primary text-lg py-6"
        >
          <Zap className="w-5 h-5 mr-2" />
          {createPositionMutation.isPending ? 'Creating...' : 'Stake Tokens'}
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
  );
};

export default StakingForm;
