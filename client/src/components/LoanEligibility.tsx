
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Clock, TrendingUp, DollarSign, Calendar } from "lucide-react";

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
      <div className="p-1 bg-green-100 dark:bg-green-900 rounded-full">
        <CheckCircle className="w-4 h-4 text-green-600" />
      </div>
    ) : (
      <div className="p-1 bg-gray-100 dark:bg-gray-800 rounded-full">
        <XCircle className="w-4 h-4 text-gray-400" />
      </div>
    );
  };

  const getStatusBadge = () => {
    if (hasActiveLoan) {
      return <Badge variant="destructive" className="text-sm px-3 py-1">Active Loan</Badge>;
    }
    if (hasPendingRequest) {
      return (
        <Badge variant="secondary" className="text-sm px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
          <Clock className="w-3 h-3 mr-1" />
          Pending Review
        </Badge>
      );
    }
    if (canApply) {
      return <Badge variant="default" className="text-sm px-3 py-1 bg-green-600 text-white">Eligible</Badge>;
    }
    return <Badge variant="outline" className="text-sm px-3 py-1">Not Eligible</Badge>;
  };

  return (
    <Card className="w-full border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-xl">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center justify-between text-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-xl">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            Loan Eligibility
          </div>
          {getStatusBadge()}
        </CardTitle>
        <CardDescription className="text-base">
          Your eligibility is based on your current XP level from platform activities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Enhanced Current Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 p-6 rounded-2xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-xl">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-lg font-semibold text-blue-900 dark:text-blue-100">Current XP</span>
            </div>
            <span className="text-3xl font-bold text-blue-900 dark:text-blue-100">{currentXP}</span>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 p-6 rounded-2xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-500/20 rounded-xl">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-lg font-semibold text-green-900 dark:text-green-100">Eligible Amount</span>
            </div>
            <span className="text-3xl font-bold text-green-900 dark:text-green-100">{eligibleAmount.toLocaleString()} XNRT</span>
          </div>
        </div>

        {/* Enhanced Loan Terms */}
        {eligibleAmount > 0 && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-6 rounded-2xl border border-gray-200 dark:border-gray-600">
            <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-600" />
              Loan Terms
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Interest Rate</div>
                <div className="text-2xl font-bold text-blue-600">5%</div>
                <div className="text-xs text-gray-500">flat rate</div>
              </div>
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Duration</div>
                <div className="text-2xl font-bold text-green-600">30</div>
                <div className="text-xs text-gray-500">days</div>
              </div>
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Repayment</div>
                <div className="text-2xl font-bold text-purple-600">{Math.floor(eligibleAmount * 1.05).toLocaleString()}</div>
                <div className="text-xs text-gray-500">XNRT</div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Requirements Progress */}
        <div>
          <h4 className="font-semibold text-lg mb-6">Eligibility Requirements</h4>
          <div className="space-y-6">
            {requirements.map((req, index) => (
              <div key={index} className="p-6 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(req.unlocked)}
                    <div>
                      <span className={`text-lg font-semibold ${req.unlocked ? 'text-green-700 dark:text-green-300' : 'text-gray-600 dark:text-gray-400'}`}>
                        {req.xp} XP → {req.amount.toLocaleString()} XNRT
                      </span>
                      <div className="text-sm text-gray-500 mt-1">
                        {req.unlocked ? '✓ Unlocked' : `${req.xp - currentXP} XP needed`}
                      </div>
                    </div>
                  </div>
                </div>
                <Progress 
                  value={getProgressPercentage(req.xp)} 
                  className="h-3 bg-gray-200 dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>0 XP</span>
                  <span>{currentXP} XP</span>
                  <span>{req.xp} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Status Messages */}
        {hasActiveLoan && (
          <div className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 border-2 border-red-200 dark:border-red-800 p-6 rounded-2xl">
            <div className="flex items-center gap-3">
              <XCircle className="w-6 h-6 text-red-600" />
              <div>
                <h4 className="font-semibold text-red-800 dark:text-red-200 mb-1">Active Loan</h4>
                <p className="text-sm text-red-700 dark:text-red-300">
                  You currently have an active loan. Please repay it before requesting a new one.
                </p>
              </div>
            </div>
          </div>
        )}

        {hasPendingRequest && (
          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 border-2 border-yellow-200 dark:border-yellow-800 p-6 rounded-2xl">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-yellow-600" />
              <div>
                <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">Pending Review</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Your loan request is pending admin review. Please wait for approval.
                </p>
              </div>
            </div>
          </div>
        )}

        {!canApply && !hasActiveLoan && !hasPendingRequest && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-2 border-gray-200 dark:border-gray-600 p-6 rounded-2xl">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-gray-500" />
              <div>
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Build Your XP</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Increase your XP by completing tasks, staking, or mining to unlock loan eligibility.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
