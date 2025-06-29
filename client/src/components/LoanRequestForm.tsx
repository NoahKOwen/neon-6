import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, DollarSign, Calendar, Percent } from "lucide-react";

const loanRequestSchema = z.object({
  requestedAmount: z.coerce.number().min(1, "Amount must be at least 1 XNRT").max(5000, "Maximum loan amount is 5000 XNRT"),
  purpose: z.string().min(10, "Please provide a detailed purpose (minimum 10 characters)").max(500, "Purpose cannot exceed 500 characters")
});

type LoanRequestFormData = z.infer<typeof loanRequestSchema>;

interface LoanRequestFormProps {
  eligibleAmount: number;
  canApply: boolean;
  onSuccess?: () => void;
}

export function LoanRequestForm({ eligibleAmount, canApply, onSuccess }: LoanRequestFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<LoanRequestFormData>({
    resolver: zodResolver(loanRequestSchema),
    defaultValues: {
      requestedAmount: eligibleAmount,
      purpose: ""
    }
  });

  const requestedAmount = watch("requestedAmount");

  const loanRequestMutation = useMutation({
    mutationFn: (data: LoanRequestFormData) => 
      apiRequest('/api/loan/request', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      toast({
        title: "Loan Request Submitted",
        description: "Your loan request has been submitted for admin review. You'll receive a notification once it's processed.",
      });
      reset();
      queryClient.invalidateQueries({ queryKey: ['/api/loan/eligibility'] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan/my-loans'] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Request Failed",
        description: error.message || "Failed to submit loan request. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: LoanRequestFormData) => {
    if (!canApply) {
      toast({
        title: "Cannot Apply",
        description: "You are not eligible for a loan at this time.",
        variant: "destructive",
      });
      return;
    }

    loanRequestMutation.mutate(data);
  };

  const calculateRepayment = (amount: number) => {
    return Math.floor(amount * 1.05); // 5% interest
  };

  if (!canApply) {
    return (
      <Card className="w-full opacity-50">
        <CardHeader>
          <CardTitle className="text-gray-500">Loan Request Form</CardTitle>
          <CardDescription>
            You are not currently eligible to apply for a loan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <p>Complete more platform activities to increase your XP and unlock loan eligibility.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Request Loan
        </CardTitle>
        <CardDescription>
          Submit a loan request based on your current XP level
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Loan Amount */}
          <div className="space-y-2">
            <Label htmlFor="requestedAmount">Requested Amount (XNRT)</Label>
            <Input
              id="requestedAmount"
              type="number"
              min={1}
              max={eligibleAmount}
              {...register("requestedAmount")}
              placeholder={`Max: ${eligibleAmount.toLocaleString()}`}
            />
            {errors.requestedAmount && (
              <p className="text-sm text-red-500">{errors.requestedAmount.message}</p>
            )}
          </div>

          {/* Loan Terms Preview */}
          {requestedAmount > 0 && (
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg space-y-3">
              <h4 className="font-medium text-blue-900 dark:text-blue-100">Loan Preview</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="text-blue-700 dark:text-blue-300">Loan Amount</div>
                    <div className="font-semibold text-blue-900 dark:text-blue-100">
                      {requestedAmount.toLocaleString()} XNRT
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="text-blue-700 dark:text-blue-300">Interest (5%)</div>
                    <div className="font-semibold text-blue-900 dark:text-blue-100">
                      {Math.floor(requestedAmount * 0.05).toLocaleString()} XNRT
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="text-blue-700 dark:text-blue-300">Total Repayment</div>
                    <div className="font-semibold text-blue-900 dark:text-blue-100">
                      {calculateRepayment(requestedAmount).toLocaleString()} XNRT
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400">
                Repayment due in 30 days from approval
              </div>
            </div>
          )}

          {/* Purpose */}
          <div className="space-y-2">
            <Label htmlFor="purpose">Loan Purpose</Label>
            <Textarea
              id="purpose"
              {...register("purpose")}
              placeholder="Please explain why you need this loan and how you plan to use it..."
              rows={4}
            />
            {errors.purpose && (
              <p className="text-sm text-red-500">{errors.purpose.message}</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Loan Terms</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Fixed interest rate of 5%</li>
              <li>• 30-day repayment period</li>
              <li>• Late payments may affect future loan eligibility</li>
              <li>• Maximum one active loan per user</li>
              <li>• Admin approval required before disbursement</li>
            </ul>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={loanRequestMutation.isPending || !canApply}
          >
            {loanRequestMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting Request...
              </>
            ) : (
              'Submit Loan Request'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}