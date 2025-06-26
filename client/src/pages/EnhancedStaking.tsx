
import React, { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Sparkles, Target, TrendingUp } from 'lucide-react';
import { useStakingPlans } from '../hooks/useStakingPlans';
import { useQuery } from '@tanstack/react-query';
import { walletService } from '../services/walletService';
import { StakingPlan } from '../services/stakingPlanService';
import PlanCard from '../components/PlanCard';
import StakingForm from '../components/StakingForm';
import MyStakes from '../components/MyStakes';

const EnhancedStaking: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<StakingPlan | null>(null);
  
  const { data: plans = [], isLoading: plansLoading } = useStakingPlans();
  const { data: walletData } = useQuery({
    queryKey: ['wallet'],
    queryFn: walletService.getWallet,
  });

  const userBalance = walletData?.balance || 0;

  const handlePlanSelect = (plan: StakingPlan) => {
    setSelectedPlan(plan);
  };

  const handleStakingSuccess = () => {
    setSelectedPlan(null);
  };

  if (plansLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="page-container py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="page-header">
          <h1 className="page-title">
            <Sparkles className="inline-block w-10 h-10 mr-3" />
            Enhanced Staking Platform
          </h1>
          <p className="page-subtitle">
            Lock your XNRT tokens in flexible plans and earn daily rewards. Choose from our tier-based plans with competitive rates.
          </p>
        </div>

        <Tabs defaultValue="stake" className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="stake" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Stake Tokens
            </TabsTrigger>
            <TabsTrigger value="positions" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              My Positions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stake" className="space-y-8">
            {/* Staking Plans Grid */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-center">Choose Your Staking Plan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    isSelected={selectedPlan?.id === plan.id}
                    onSelect={handlePlanSelect}
                  />
                ))}
              </div>
            </div>

            {/* Staking Form */}
            <StakingForm
              selectedPlan={selectedPlan}
              userBalance={userBalance}
              onSuccess={handleStakingSuccess}
            />
          </TabsContent>

          <TabsContent value="positions" className="space-y-6">
            <MyStakes />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EnhancedStaking;
