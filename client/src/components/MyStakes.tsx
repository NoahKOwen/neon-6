
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Clock, TrendingUp, Target, X } from 'lucide-react';
import { StakingPosition, calculateROI } from '../services/stakingPlanService';
import { useStakingPositions, useCancelStakingPosition } from '../hooks/useStakingPlans';
import { stakingService } from '../services/stakingService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

const MyStakes: React.FC = () => {
  const { data: positions = [], isLoading } = useStakingPositions();
  const cancelPositionMutation = useCancelStakingPosition();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const claimStakeMutation = useMutation({
    mutationFn: stakingService.claimStake,
    onSuccess: (data) => {
      toast({
        title: "ROI Claimed Successfully!",
        description: `ROI Claimed: ${data.totalPayout} XNRT (Principal: ${data.principal} + ROI: ${data.roi})`,
      });
      queryClient.invalidateQueries({ queryKey: ['myStakes'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      toast({
        title: "Claim Failed",
        description: error.response?.data?.message || "Failed to claim ROI",
        variant: "destructive",
      });
    },
  });

  const handleCancel = async (positionId: string) => {
    if (window.confirm('Are you sure you want to cancel this staking position?')) {
      try {
        await cancelPositionMutation.mutateAsync(positionId);
      } catch (error) {
        console.error('Failed to cancel position:', error);
      }
    }
  };

  const handleClaimROI = async (stakeId: string) => {
    try {
      await claimStakeMutation.mutateAsync(stakeId);
    } catch (error) {
      console.error('Failed to claim ROI:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'matured': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysRemaining = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardContent className="pt-6">
          <div className="text-center">Loading your stakes...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          My Staking Positions ({positions.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {positions.length === 0 ? (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No staking positions found</p>
            <p className="text-gray-400">Start staking to see your investments here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {positions.map((position) => {
              const expectedROI = calculateROI(position.amount, position.plan.dailyRate, position.plan.durationDays);
              const daysRemaining = getDaysRemaining(position.endDate);
              const isActive = position.status === 'active';
              
              return (
                <Card key={position.id} className="card-hover">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold text-lg">{position.plan.name}</h4>
                          <Badge className={getStatusColor(position.status)}>
                            {position.status}
                          </Badge>
                          <Badge variant="outline">
                            {position.plan.tier}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-6 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            {position.amount.toLocaleString()} XNRT
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            Expected: +{expectedROI.toFixed(0)} XNRT
                          </span>
                          {isActive && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {daysRemaining} days remaining
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Daily Rate: {position.plan.dailyRate}/10K
                          </Badge>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Duration: {position.plan.durationDays} days
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="text-right text-sm text-gray-500 space-y-2">
                        <div>
                          Started: {new Date(position.startDate).toLocaleDateString()}
                        </div>
                        <div>
                          Ends: {new Date(position.endDate).toLocaleDateString()}
                        </div>
                        {isActive && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancel(position.id)}
                            disabled={cancelPositionMutation.isPending}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            <X className="w-3 h-3 mr-1" />
                            Cancel
                          </Button>
                        )}
                        {position.status === "matured" && position.claimStatus === "pending" && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleClaimROI(position.id)}
                            disabled={claimStakeMutation.isPending}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <TrendingUp className="w-3 h-3 mr-1" />
                            Claim ROI
                          </Button>
                        )}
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
  );
};

export default MyStakes;
