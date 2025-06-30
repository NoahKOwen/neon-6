import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { StakingPlansGrid } from '@/components/StakingPlansGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Zap, TrendingUp, DollarSign } from 'lucide-react';

interface StakingPlan {
  id: string;
  name: string;
  durationDays: number;
  dailyRate: number;
  minXNRT: number;
  maxXNRT: number;
  tier: string;
  isActive: boolean;
  calculatedROI?: number; // NEW: Injected manually below
}

export default function StakingPlans() {
  const { data: plansData, isLoading, error } = useQuery({
    queryKey: ['/api/unified/staking-tiers'],
  });

  // Extract raw plans
  const rawPlans: StakingPlan[] = plansData?.data?.tiers || [];

  // Add calculated ROI to each plan (dailyRate is per 10K, so we divide by 10000)
  const plans: StakingPlan[] = rawPlans.map(plan => ({
    ...plan,
    calculatedROI: ((plan.dailyRate / 10000) * plan.durationDays * 100),
  }));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Skeleton className="h-12 w-96 mx-auto mb-4" />
            <Skeleton className="h-6 w-[600px] mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="border-slate-700 bg-slate-800/50">
                <CardHeader>
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-8 w-32" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <Card className="border-red-700 bg-red-900/20 max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-400">
              <AlertCircle className="h-5 w-5" />
              Error Loading Staking Plans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300">
              Unable to load staking plans. Please try refreshing the page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Stats
  const totalPlans = plans.length;
  const shortestDuration = Math.min(...plans.map(p => p.durationDays));
  const longestDuration = Math.max(...plans.map(p => p.durationDays));
  const highestROI = Math.max(...plans.map(p => p.calculatedROI ?? 0));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />
            <Zap className="h-5 w-5 text-purple-400 animate-pulse" />
            <div className="h-px w-8 bg-gradient-to-r from-transparent via-purple-400 to-transparent" />
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
          </div>

          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Staking Plans
          </h1>

          <p className="text-xl text-slate-300 max-w-4xl mx-auto leading-relaxed mb-8">
            Choose from our{" "}
            <span className="text-blue-400 font-semibold">{totalPlans} premium staking plans</span>. 
            Stake your XNRT tokens for{" "}
            <span className="text-purple-400 font-semibold">{shortestDuration} to {longestDuration} days</span>{" "}
            and earn up to{" "}
            <span className="text-green-400 font-semibold">{highestROI.toFixed(1)}% returns</span>.
          </p>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-12">
            <Card className="border-slate-700 bg-slate-800/50">
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{totalPlans}</div>
                <div className="text-sm text-slate-400">Active Plans</div>
              </CardContent>
            </Card>

            <Card className="border-slate-700 bg-slate-800/50">
              <CardContent className="p-6 text-center">
                <DollarSign className="h-8 w-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{highestROI.toFixed(1)}%</div>
                <div className="text-sm text-slate-400">Highest ROI</div>
              </CardContent>
            </Card>

            <Card className="border-slate-700 bg-slate-800/50">
              <CardContent className="p-6 text-center">
                <Zap className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{shortestDuration}d</div>
                <div className="text-sm text-slate-400">Shortest Duration</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Staking Plans Grid */}
        <StakingPlansGrid plans={plans} />

        {/* Footer Info */}
        <div className="mt-16 text-center">
          <Card className="border-slate-700 bg-slate-800/30 max-w-4xl mx-auto">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-white mb-4">How It Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-300">
                <div>
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">1</div>
                  <p><strong>Choose a Plan:</strong> Select from our range of staking durations and ROI rates.</p>
                </div>
                <div>
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">2</div>
                  <p><strong>Stake Tokens:</strong> Lock your XNRT tokens for the selected duration.</p>
                </div>
                <div>
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">3</div>
                  <p><strong>Earn Rewards:</strong> Receive your returns automatically when the stake matures.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}