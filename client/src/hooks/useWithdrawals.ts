
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { withdrawalService } from '../services/withdrawalService';
import { toast } from './use-toast';

export const useWithdrawals = () => {
  const queryClient = useQueryClient();

  const userWithdrawals = useQuery({
    queryKey: ['userWithdrawals'],
    queryFn: withdrawalService.getUserWithdrawals,
  });

  const createWithdrawal = useMutation({
    mutationFn: withdrawalService.createWithdrawal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userWithdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      toast({
        title: "Success",
        description: "Withdrawal request submitted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create withdrawal",
        variant: "destructive",
      });
    },
  });

  return {
    userWithdrawals,
    createWithdrawal,
  };
};

export const useAdminWithdrawals = () => {
  const queryClient = useQueryClient();

  const allWithdrawals = useQuery({
    queryKey: ['allWithdrawals'],
    queryFn: () => withdrawalService.getAllWithdrawals(),
  });

  const withdrawalStats = useQuery({
    queryKey: ['withdrawalStats'],
    queryFn: withdrawalService.getWithdrawalStats,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, adminNote }: { 
      id: number; 
      status: string; 
      adminNote?: string;
    }) => withdrawalService.updateWithdrawalStatus(id, status, adminNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allWithdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['withdrawalStats'] });
      toast({
        title: "Success",
        description: "Withdrawal status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update withdrawal",
        variant: "destructive",
      });
    },
  });

  return {
    allWithdrawals,
    withdrawalStats,
    updateStatus,
  };
};
