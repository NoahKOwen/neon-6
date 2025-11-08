import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CheckCircle, 
  AlertTriangle, 
  BarChart3, 
  RefreshCw, 
  Coins, 
  Trophy, 
  Pickaxe, 
  Users,
  Eye,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import API from '../api';

interface RewardAudit {
  totalCalculated: number;
  currentBalance: number;
  discrepancy: number;
  breakdown: {
    achievements: number;
    tasks: number;
    mining: number;
    referrals: number;
  };
  isSynchronized: boolean;
  recommendations: string[];
}

interface RewardBreakdown {
  breakdown: {
    achievements: number;
    tasks: number;
    mining: number;
    referrals: number;
  };
  percentages: {
    achievements: string;
    tasks: string;
    mining: string;
    referrals: string;
  };
  totalEarned: number;
  currentBalance: number;
  balanceAccuracy: string;
}

export default function RewardAuditPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuditing, setIsAuditing] = useState(false);

  // Fetch reward audit
  const { data: auditData, isLoading: auditLoading, refetch: refetchAudit } = useQuery({
    queryKey: ['/rewards/audit'],
    queryFn: async () => {
      const response = await API.get('/rewards/audit');
      return response.data.data as RewardAudit;
    },
  });

  // Fetch reward breakdown
  const { data: breakdownData, isLoading: breakdownLoading } = useQuery({
    queryKey: ['/rewards/breakdown'],
    queryFn: async () => {
      const response = await API.get('/rewards/breakdown');
      return response.data.data as RewardBreakdown;
    },
  });

  const refreshAudit = async () => {
    setIsAuditing(true);
    try {
      await refetchAudit();
      await queryClient.invalidateQueries({ queryKey: ['/rewards'] });
      await queryClient.invalidateQueries({ queryKey: ['/user/stats'] });
      await queryClient.invalidateQueries({ queryKey: ['/wallet-module/wallet'] });
      
      toast({
        title: "Audit Refreshed",
        description: "Reward system audit has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Audit Failed",
        description: "Failed to refresh reward audit. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAuditing(false);
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'achievements': return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 'tasks': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'mining': return <Pickaxe className="h-5 w-5 text-blue-500" />;
      case 'referrals': return <Users className="h-5 w-5 text-purple-500" />;
      default: return <Coins className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (isSynchronized: boolean) => {
    return isSynchronized 
      ? "bg-green-500/10 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400" 
      : "bg-red-500/10 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400";
  };

  const getAccuracyColor = (accuracy: string) => {
    return accuracy === 'Perfect' 
      ? "text-green-600 dark:text-green-400" 
      : "text-orange-600 dark:text-orange-400";
  };

  if (auditLoading || breakdownLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Reward System Audit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Reward System Audit
            </CardTitle>
            <CardDescription>
              Monitor and verify all reward system balances
            </CardDescription>
          </div>
          <Button 
            onClick={refreshAudit} 
            disabled={isAuditing}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isAuditing ? 'animate-spin' : ''}`} />
            {isAuditing ? 'Auditing...' : 'Refresh'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
            <TabsTrigger value="recommendations">Status</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {auditData && (
              <>
                {/* Synchronization Status */}
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    {auditData.isSynchronized ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-6 w-6 text-red-500" />
                    )}
                    <div>
                      <h3 className="font-semibold">
                        {auditData.isSynchronized ? 'Fully Synchronized' : 'Discrepancy Detected'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Current Balance: {auditData.currentBalance.toLocaleString()} XNRT
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={getStatusColor(auditData.isSynchronized)}
                  >
                    {auditData.isSynchronized ? 'Perfect' : `±${auditData.discrepancy} XNRT`}
                  </Badge>
                </div>

                {/* Balance Comparison */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-sm font-medium">Calculated Total</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                      {auditData.totalCalculated.toLocaleString()}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">From all reward sources</p>
                  </div>

                  <div className="p-4 rounded-lg border bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <Coins className="h-4 w-4" />
                      <span className="text-sm font-medium">Wallet Balance</span>
                    </div>
                    <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                      {auditData.currentBalance.toLocaleString()}
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400">Current XNRT balance</p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-4">
            {breakdownData && (
              <>
                {/* Accuracy Status */}
                <div className="flex items-center justify-between p-3 rounded-lg border bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span className="font-medium">Balance Accuracy</span>
                  </div>
                  <span className={`font-bold ${getAccuracyColor(breakdownData.balanceAccuracy)}`}>
                    {breakdownData.balanceAccuracy}
                  </span>
                </div>

                {/* Reward Sources Breakdown */}
                <div className="space-y-3">
                  {Object.entries(breakdownData.breakdown).map(([source, amount]) => (
                    <div key={source} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getRewardIcon(source)}
                          <span className="font-medium capitalize">{source}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold">{amount.toLocaleString()} XNRT</span>
                          <span className="text-sm text-gray-500 ml-2">
                            ({breakdownData.percentages[source as keyof typeof breakdownData.percentages]}%)
                          </span>
                        </div>
                      </div>
                      <Progress 
                        value={parseFloat(breakdownData.percentages[source as keyof typeof breakdownData.percentages])} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Earned</p>
                    <p className="text-lg font-bold">{breakdownData.totalEarned.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Current Balance</p>
                    <p className="text-lg font-bold">{breakdownData.currentBalance.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Sources</p>
                    <p className="text-lg font-bold">{Object.keys(breakdownData.breakdown).length}</p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            {auditData && (
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  System Recommendations
                </h3>
                {auditData.recommendations.map((recommendation, index) => (
                  <div 
                    key={index}
                    className={`p-3 rounded-lg border ${
                      auditData.isSynchronized 
                        ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800' 
                        : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800'
                    }`}
                  >
                    <p className={`text-sm ${
                      auditData.isSynchronized 
                        ? 'text-green-700 dark:text-green-300' 
                        : 'text-yellow-700 dark:text-yellow-300'
                    }`}>
                      {recommendation}
                    </p>
                  </div>
                ))}
                
                {!auditData.isSynchronized && (
                  <div className="mt-4 p-4 rounded-lg border border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
                    <h4 className="font-medium text-orange-800 dark:text-orange-200 mb-2">
                      Next Steps
                    </h4>
                    <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                      <li>• Review recent transactions for discrepancies</li>
                      <li>• Check if recent rewards were properly credited</li>
                      <li>• Contact support if issue persists</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}