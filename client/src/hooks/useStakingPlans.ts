
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stakingPlanService, StakingPlan, CreateStakingPositionRequest } from '../services/stakingPlanService';

export const useStakingPlans = () => {
  return useQuery({
    queryKey: ['staking-plans'],
    queryFn: stakingPlanService.getStakingPlans,
  });
};

export const useStakingPositions = () => {
  return useQuery({
    queryKey: ['staking-positions'],
    queryFn: stakingPlanService.getUserStakingPositions,
  });
};

export const useCreateStakingPlan = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: stakingPlanService.createStakingPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staking-plans'] });
    },
  });
};

export const useCreateStakingPosition = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: stakingPlanService.createStakingPosition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staking-positions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useCancelStakingPosition = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: stakingPlanService.cancelStakingPosition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staking-positions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useDeleteStakingPlan = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: stakingPlanService.deleteStakingPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staking-plans'] });
    },
  });
};
