import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Clock } from "lucide-react";

interface EligibilityRequirement {
  xp: number;
  amount: number;
  unlocked: boolean;
}

interface LoanEligibilityProps {
  currentXP: number;
  eligibleAmount: number;
  hasActiveLoan: boolean;
  hasPendingRequest: boolean;
  canApply: boolean;
  requirements: EligibilityRequirement[];
}

export function LoanEligibility({ 
  currentXP, 
  eligibleAmount, 
  hasActiveLoan, 
  hasPendingRequest, 
  canApply, 
  requirements 
}: LoanEligibilityProps) {
  const getProgressPercentage = (targetXP: number) => {
    return Math.min((currentXP / targetXP) * 100, 100);
  };

  const getStatusIcon = (unlocked: boolean) => {
    return unlocked ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : (
      <XCircle className="w-4 h-4 text-gray-400" />
    );
  };

  const getStatusBadge = () => {
    if (hasActiveLoan) {
      return <Badge variant="destructive">Active Loan</Badge>;
    }
    if (hasPendingRequest) {
      return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending Review</Badge>;
    }
    if (canApply) {
      return <Badge variant="default">Eligible</Badge>;
    }
    return <Badge variant="outline">Not Eligible</Badge>;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Loan Eligibility
          {getStatusBadge()}
        </CardTitle>
        <CardDescription>
          Your eligibility is based on your current XP level from platform activities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Status */}
        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Current XP</span>
            <span className="text-lg font-bold text-blue-900 dark:text-blue-100">{currentXP}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Eligible Amount</span>
            <span className="text-lg font-bold text-blue-900 dark:text-blue-100">{eligibleAmount.toLocaleString()} XNRT</span>
          </div>
        </div>

        {/* Loan Terms */}
        {eligibleAmount > 0 && (
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Loan Terms</h4>
            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex justify-between">
                <span>Interest Rate:</span>
                <span>5% flat</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span>30 days</span>
              </div>
              <div className="flex justify-between">
                <span>Total to Repay:</span>
                <span className="font-medium">{Math.floor(eligibleAmount * 1.05).toLocaleString()} XNRT</span>
              </div>
            </div>
          </div>
        )}

        {/* Requirements Progress */}
        <div>
          <h4 className="font-medium mb-4">Eligibility Requirements</h4>
          <div className="space-y-4">
            {requirements.map((req, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(req.unlocked)}
                    <span className={`text-sm font-medium ${req.unlocked ? 'text-green-700 dark:text-green-300' : 'text-gray-600 dark:text-gray-400'}`}>
                      {req.xp} XP → {req.amount.toLocaleString()} XNRT
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {req.unlocked ? 'Unlocked' : `${req.xp - currentXP} XP needed`}
                  </span>
                </div>
                <Progress 
                  value={getProgressPercentage(req.xp)} 
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Status Messages */}
        {hasActiveLoan && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-300">
              You currently have an active loan. Please repay it before requesting a new one.
            </p>
          </div>
        )}

        {hasPendingRequest && (
          <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg">
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              Your loan request is pending admin review. Please wait for approval.
            </p>
          </div>
        )}

        {!canApply && !hasActiveLoan && !hasPendingRequest && (
          <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Increase your XP by completing tasks, staking, or mining to unlock loan eligibility.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}