
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from '../components/ui/use-toast';
import { referralService } from '../services/referralService';
import { Settings, Users, DollarSign, TrendingUp } from 'lucide-react';
import PermissionGuard from '../components/PermissionGuard';

export default function AdminReferrals() {
  const [rewards, setRewards] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [configLoading, setConfigLoading] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rewardsResponse, configResponse] = await Promise.all([
        referralService.getAllRewards(),
        referralService.getReferralConfig()
      ]);

      if (rewardsResponse.success) {
        setRewards(rewardsResponse.data.rewards);
      }

      if (configResponse.success) {
        setConfig(configResponse.data);
      }
    } catch (error) {
      console.error('Error fetching admin referral data:', error);
      toast({
        title: "Error",
        description: "Failed to load referral data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setConfigLoading(true);
      const formData = new FormData(e.currentTarget);
      
      const updateData = {
        bonusPercent: parseFloat(formData.get('bonusPercent') as string),
        level1Percent: parseFloat(formData.get('level1Percent') as string),
        level2Percent: parseFloat(formData.get('level2Percent') as string),
        level3Percent: parseFloat(formData.get('level3Percent') as string),
        conversionRate: parseInt(formData.get('conversionRate') as string),
      };

      const response = await referralService.updateReferralConfig(updateData);
      
      if (response.success) {
        setConfig(response.data);
        setConfigModalOpen(false);
        toast({
          title: "Success",
          description: "Referral configuration updated successfully",
        });
      }
    } catch (error) {
      console.error('Error updating config:', error);
      toast({
        title: "Error",
        description: "Failed to update configuration",
        variant: "destructive",
      });
    } finally {
      setConfigLoading(false);
    }
  };

  const totalRewards = rewards.reduce((sum, reward) => sum + reward.amount, 0);
  const totalRewardedUsers = new Set(rewards.map(r => r.referrerEmail)).size;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <PermissionGuard permissions={['VIEW_REFERRALS']}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Referral Management
              </h1>
              <p className="text-gray-300 text-lg mt-2">
                Manage referral rewards and configuration
              </p>
            </div>
            
            <PermissionGuard permissions={['MANAGE_REFERRALS']}>
              <Dialog open={configModalOpen} onOpenChange={setConfigModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Configure
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect max-w-md">
                  <DialogHeader>
                    <DialogTitle>Referral Configuration</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={updateConfig} className="space-y-4">
                    <div>
                      <Label htmlFor="bonusPercent">Total Bonus Percent</Label>
                      <Input
                        id="bonusPercent"
                        name="bonusPercent"
                        type="number"
                        step="0.01"
                        defaultValue={config?.bonusPercent || 10}
                        required
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <div>
                      <Label htmlFor="level1Percent">Level 1 Percent</Label>
                      <Input
                        id="level1Percent"
                        name="level1Percent"
                        type="number"
                        step="0.01"
                        defaultValue={config?.level1Percent || 6}
                        required
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <div>
                      <Label htmlFor="level2Percent">Level 2 Percent</Label>
                      <Input
                        id="level2Percent"
                        name="level2Percent"
                        type="number"
                        step="0.01"
                        defaultValue={config?.level2Percent || 3}
                        required
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <div>
                      <Label htmlFor="level3Percent">Level 3 Percent</Label>
                      <Input
                        id="level3Percent"
                        name="level3Percent"
                        type="number"
                        step="0.01"
                        defaultValue={config?.level3Percent || 1}
                        required
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <div>
                      <Label htmlFor="conversionRate">Conversion Rate (XNRT per USDT)</Label>
                      <Input
                        id="conversionRate"
                        name="conversionRate"
                        type="number"
                        defaultValue={config?.conversionRate || 100}
                        required
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <Button type="submit" disabled={configLoading} className="w-full">
                      {configLoading ? 'Updating...' : 'Update Configuration'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </PermissionGuard>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Rewards Distributed
                </CardTitle>
                <DollarSign className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-400">
                  {totalRewards.toLocaleString()} XNRT
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Referrers
                </CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-400">
                  {totalRewardedUsers}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Transactions
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-400">
                  {rewards.length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Configuration Display */}
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader>
              <CardTitle>Current Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{config?.bonusPercent || 10}%</div>
                  <div className="text-sm text-muted-foreground">Total Bonus</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">{config?.level1Percent || 6}%</div>
                  <div className="text-sm text-muted-foreground">Level 1</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-400">{config?.level2Percent || 3}%</div>
                  <div className="text-sm text-muted-foreground">Level 2</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-400">{config?.level3Percent || 1}%</div>
                  <div className="text-sm text-muted-foreground">Level 3</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{config?.conversionRate || 100}</div>
                  <div className="text-sm text-muted-foreground">XNRT/USDT</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rewards Table */}
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader>
              <CardTitle>Recent Referral Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              {rewards.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No referral rewards yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {rewards.slice(0, 20).map((reward, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={reward.level === 1 ? "default" : reward.level === 2 ? "secondary" : "outline"}>
                            Level {reward.level}
                          </Badge>
                          <span className="text-sm font-medium">{reward.referrerEmail}</span>
                          <span className="text-xs text-muted-foreground">→</span>
                          <span className="text-sm text-muted-foreground">{reward.refereeEmail}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Deposit: ${reward.depositAmount} • {new Date(reward.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-400">
                          +{reward.amount} XNRT
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionGuard>
  );
}
