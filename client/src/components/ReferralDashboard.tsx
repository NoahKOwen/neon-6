import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Copy, Users, DollarSign, TrendingUp, Share2, Link2, Gift } from 'lucide-react';
import { API } from '../api';
import { useAuth } from '../contexts/AuthContext';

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

function StatCard({ title, value, count, color, icon: Icon }: { 
  title: string; 
  value: string; 
  count?: number;
  color: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          {count !== undefined && (
            <Badge variant="outline" className="text-xs">
              {count} referrals
            </Badge>
          )}
        </div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <h3 className="text-xl font-bold text-gray-900">{value}</h3>
      </CardContent>
    </Card>
  );
}

export default function ReferralDashboard() {
  const { userInfo } = useAuth();
  const { toast } = useToast();
  
  const { data: referralData, isLoading, error } = useQuery<{ success: boolean; data: ReferralSummary }>({
    queryKey: ['/api/referrals/my-summary'],
    queryFn: async () => {
      const response = await API.get('/referrals/my-summary');
      return response.data;
    },
  });

  const referralLink = `${window.location.origin}/register?ref=${userInfo?.userId || ''}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      toast({
        title: "Link Copied!",
        description: "Your referral link has been copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Please copy the link manually.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-6 w-6 text-purple-600" />
              Referral Program
            </CardTitle>
            <CardDescription>Loading your referral dashboard...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !referralData?.success) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-6 w-6 text-purple-600" />
            Referral Program
          </CardTitle>
          <CardDescription>Unable to load referral data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Please try again later or contact support if the issue persists.</p>
        </CardContent>
      </Card>
    );
  }

  const summary = referralData.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl text-purple-800">
            <Share2 className="h-7 w-7" />
            Referral Program
          </CardTitle>
          <CardDescription className="text-purple-700 text-base">
            Earn rewards by inviting friends! Get 6% from Level 1, 3% from Level 2, and 1% from Level 3 referrals.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Referral Link Section */}
      <Card className="border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Link2 className="h-5 w-5" />
            Your Referral Link
          </CardTitle>
          <CardDescription>Share this link to earn rewards when people sign up</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button
              onClick={copyToClipboard}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4" />
            <span>Total Referrals: {summary.totalReferrals}</span>
          </div>
        </CardContent>
      </Card>

      {/* Earnings Overview */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <DollarSign className="h-5 w-5" />
            Total Referral Earnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <div className="text-4xl font-bold text-green-700 mb-2">
              {summary.totalReferralReward.toLocaleString()} XNRT
            </div>
            <p className="text-green-600">Total earnings from all referral levels</p>
          </div>
        </CardContent>
      </Card>

      {/* Level Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-600" />
            Earnings Breakdown by Level
          </CardTitle>
          <CardDescription>Detailed view of your referral rewards by level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Level 1 (6%)"
              value={`${summary.level1Reward.toLocaleString()} XNRT`}
              count={summary.level1Count}
              color="bg-green-100 text-green-600"
              icon={Gift}
            />
            <StatCard
              title="Level 2 (3%)"
              value={`${summary.level2Reward.toLocaleString()} XNRT`}
              count={summary.level2Count}
              color="bg-blue-100 text-blue-600"
              icon={Gift}
            />
            <StatCard
              title="Level 3 (1%)"
              value={`${summary.level3Reward.toLocaleString()} XNRT`}
              count={summary.level3Count}
              color="bg-orange-100 text-orange-600"
              icon={Gift}
            />
            <StatCard
              title="Total Earned"
              value={`${summary.totalReferralReward.toLocaleString()} XNRT`}
              count={summary.totalReferrals}
              color="bg-purple-100 text-purple-600"
              icon={DollarSign}
            />
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card className="bg-gray-50 border-gray-200">
        <CardHeader>
          <CardTitle className="text-gray-800">How Referral Rewards Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
            <div>
              <p className="font-medium">Level 1 - Direct Referrals (6%)</p>
              <p className="text-sm text-gray-600">When someone you directly referred makes a deposit, you earn 6% of their XNRT amount.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
            <div>
              <p className="font-medium">Level 2 - Indirect Referrals (3%)</p>
              <p className="text-sm text-gray-600">When your direct referrals refer someone who makes a deposit, you earn 3%.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
            <div>
              <p className="font-medium">Level 3 - Deep Network (1%)</p>
              <p className="text-sm text-gray-600">When level 2 referrals refer someone who makes a deposit, you earn 1%.</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Rewards are automatically distributed when deposits are approved by administrators. 
              The remaining percentage goes to the company pool.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}