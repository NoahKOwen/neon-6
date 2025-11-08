import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, TrendingUp, Gift } from 'lucide-react';
import { API } from '../api';

interface ReferralSummary {
  level1Reward: number;
  level2Reward: number;
  level3Reward: number;
  totalReferralReward: number;
  level1Count: number;
  level2Count: number;
  level3Count: number;
  totalReferrals: number;
}

export function ReferralEarnings() {
  const { data: referralData, isLoading, error } = useQuery<{ success: boolean; data: ReferralSummary }>({
    queryKey: ['/api/referrals/my-summary'],
    queryFn: async () => {
      const response = await API.get('/referrals/my-summary');
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Referral Earnings
          </CardTitle>
          <CardDescription>Loading your referral rewards...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !referralData?.success) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Referral Earnings
          </CardTitle>
          <CardDescription>Unable to load referral data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Please try again later</p>
        </CardContent>
      </Card>
    );
  }

  const summary = referralData.data;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-purple-600" />
          Referral Earnings
        </CardTitle>
        <CardDescription>
          Earn rewards from your referral network (6% + 3% + 1%)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Total Earnings */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-full">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Referral Earnings</p>
              <p className="text-2xl font-bold text-gray-900">
                {summary.totalReferralReward.toLocaleString()} XNRT
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-purple-100 text-purple-700">
            <Users className="h-3 w-3 mr-1" />
            {summary.totalReferrals} Referrals
          </Badge>
        </div>

        {/* Level Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Level 1 - Direct Referrals */}
          <div className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Level 1</span>
              </div>
              <Badge variant="outline" className="text-green-600 border-green-200">6%</Badge>
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {summary.level1Reward.toLocaleString()} XNRT
            </p>
            <p className="text-xs text-gray-500">
              {summary.level1Count} direct referrals
            </p>
          </div>

          {/* Level 2 - Indirect Referrals */}
          <div className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium">Level 2</span>
              </div>
              <Badge variant="outline" className="text-blue-600 border-blue-200">3%</Badge>
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {summary.level2Reward.toLocaleString()} XNRT
            </p>
            <p className="text-xs text-gray-500">
              {summary.level2Count} indirect referrals
            </p>
          </div>

          {/* Level 3 - Deep Network */}
          <div className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-sm font-medium">Level 3</span>
              </div>
              <Badge variant="outline" className="text-orange-600 border-orange-200">1%</Badge>
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {summary.level3Reward.toLocaleString()} XNRT
            </p>
            <p className="text-xs text-gray-500">
              {summary.level3Count} deep network referrals
            </p>
          </div>
        </div>

        {/* Info Section */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-start gap-3">
            <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900 mb-1">How Referral Rewards Work</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                When someone you referred makes a deposit, you earn 6% of their XNRT amount. 
                When their referrals deposit, you earn 3%. When those referrals make deposits, you earn 1%. 
                Rewards are automatically distributed when deposits are approved.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}