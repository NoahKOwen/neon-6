
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Clock, TrendingUp, Target } from 'lucide-react';
import { StakingPlan, calculateROI } from '../services/stakingPlanService';

interface PlanCardProps {
  plan: StakingPlan;
  isSelected?: boolean;
  onSelect: (plan: StakingPlan) => void;
  className?: string;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, isSelected, onSelect, className = '' }) => {
  const dailyReturn = (plan.dailyRate / 10000) * 1000; // Daily return per 1000 XNRT
  const totalROI = calculateROI(1000, plan.dailyRate, plan.durationDays);

  return (
    <Card
      className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 ${
        isSelected
          ? "ring-2 ring-blue-500 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50"
          : "hover:shadow-md"
      } ${className}`}
      onClick={() => onSelect(plan)}
    >
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-gray-800">
            {plan.name}
          </CardTitle>
          <Badge variant="secondary" className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
            {plan.tier}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-gray-600">
          <DollarSign className="w-4 h-4" />
          <span className="text-sm">
            {plan.minXNRT.toLocaleString()} - {plan.maxXNRT.toLocaleString()} XNRT
          </span>
        </div>
        
        <div className="flex items-center gap-2 text-gray-600">
          <Clock className="w-4 h-4" />
          <span className="text-sm">{plan.durationDays} days duration</span>
        </div>

        <div className="flex items-center gap-2 text-gray-600">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm">
            {dailyReturn.toFixed(2)} XNRT/day per 1K staked
          </span>
        </div>

        <div className="pt-2 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total ROI (1K XNRT):</span>
            <Badge variant="outline" className="text-green-600 border-green-600">
              +{totalROI.toFixed(0)} XNRT
            </Badge>
          </div>
        </div>

        {isSelected && (
          <div className="pt-2 border-t">
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <Target className="w-3 h-3 mr-1" />
              Selected
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PlanCard;
