import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { usePermissions } from "../hooks/usePermissions";
import API from "../api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { BarChart3, TrendingUp, Users, DollarSign, Calendar } from "lucide-react";
import AdminNavigation from "../components/AdminNavigation";
import PermissionGuard from "../components/PermissionGuard";
// import StakingChart from "../components/charts/StakingChart"; // Removed
import AnalyticsChart from "../components/charts/AnalyticsChart";
import UserActivityChart from "../components/charts/UserActivityChart";

interface AnalyticsData {
  stakingData: Array<{
    tierName: string;
    totalStaked: number;
    activeStakes: number;
    roiPercent: number;
  }>;
  timeSeriesData: Array<{
    date: string;
    totalUsers: number;
    totalDeposits: number;
    totalStakes: number;
    activeStakes: number;
  }>;
  userActivityData: Array<{
    role: string;
    count: number;
    activeCount: number;
    kycApproved: number;
  }>;
  platformStats: {
    totalUsers: number;
    totalDeposits: number;
    totalStakes: number;
    totalWithdrawals: number;
    activeUsers: number;
    kycApproved: number;
  };
}

const Analytics = () => {
  const { userInfo } = useAuth();
  const { canAccessAdmin, hasPermission } = usePermissions();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("30");
  const [selectedMetric, setSelectedMetric] = useState<'users' | 'deposits' | 'stakes'>('users');

  useEffect(() => {
    if (hasPermission("VIEW_ANALYTICS")) {
      fetchAnalytics();
    }
  }, [timeRange, hasPermission]);

  const fetchAnalytics = async () => {
    try {
      const response = await API.get(`/admin/analytics?days=${timeRange}`);
      setAnalyticsData(response.data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast({
        title: "Error",
        description: "Failed to load analytics data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    await fetchAnalytics();
  };

  if (!hasPermission("VIEW_ANALYTICS")) {
    return (
      <PermissionGuard requiredPermission="VIEW_ANALYTICS">
        <div />
      </PermissionGuard>
    );
  }

  if (loading) {
    return (
      <>
        <AdminNavigation />
        <div className="p-6 flex items-center justify-center">
          <div className="text-lg">Loading analytics...</div>
        </div>
      </>
    );
  }

  if (!analyticsData) {
    return (
      <>
        <AdminNavigation />
        <div className="p-6 text-center">
          <p className="text-gray-500">No analytics data available</p>
          <Button onClick={refreshData} className="mt-4">
            Retry
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNavigation />
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <BarChart3 className="h-8 w-8" />
                Platform Analytics
              </h1>
              <p className="text-gray-600 mt-2">Comprehensive platform performance metrics</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Time Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={refreshData} variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.platformStats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {analyticsData.platformStats.activeUsers} active users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.platformStats.totalDeposits.toLocaleString()} XNRT</div>
              <p className="text-xs text-muted-foreground">
                Platform deposits
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Stakes</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.platformStats.totalStakes.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Total staking positions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">KYC Approved</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.platformStats.kycApproved.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Verified users
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Staking Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Staking Distribution by Tier</CardTitle>
              <CardDescription>
                Total XNRT staked across different tiers
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* <StakingChart 
                data={analyticsData.stakingData} 
                type="bar"
                title="Staking by Tier"
              /> */}
              <div className="text-center text-muted-foreground p-8">
                Staking chart temporarily unavailable
              </div>
            </CardContent>
          </Card>

          {/* User Activity by Role */}
          <Card>
            <CardHeader>
              <CardTitle>User Activity by Role</CardTitle>
              <CardDescription>
                User distribution and activity across roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <UserActivityChart 
                data={analyticsData.userActivityData}
                title="Users by Role"
              />
            </CardContent>
          </Card>
        </div>

        {/* Time Series Chart */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Platform Growth Trends
              <Select value={selectedMetric} onValueChange={(value: 'users' | 'deposits' | 'stakes') => setSelectedMetric(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Metric" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="deposits">Deposits</SelectItem>
                  <SelectItem value="stakes">Stakes</SelectItem>
                </SelectContent>
              </Select>
            </CardTitle>
            <CardDescription>
              Platform metrics over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnalyticsChart 
              data={analyticsData.timeSeriesData}
              metric={selectedMetric}
              title={`${selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} Growth Over Time`}
            />
          </CardContent>
        </Card>

        {/* Staking Tier Distribution (Doughnut) */}
        <Card>
          <CardHeader>
            <CardTitle>Staking Tier Distribution</CardTitle>
            <CardDescription>
              Percentage distribution of stakes across tiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-md mx-auto">
              {/* <StakingChart 
                data={analyticsData.stakingData} 
                type="doughnut"
                title="Tier Distribution"
              /> */}
              <div className="text-center text-muted-foreground p-8">
                Staking chart temporarily unavailable
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default Analytics;