
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from '../components/ui/use-toast';
import { referralService, ReferralData, ReferralCodeData } from '../services/referralService';
import { Copy, Share2, Users, DollarSign, Trophy, Gift } from 'lucide-react';

export default function Referrals() {
  const { userInfo } = useAuth();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [referralCode, setReferralCode] = useState<ReferralCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    try {
      setLoading(true);
      const [rewardsResponse, codeResponse] = await Promise.all([
        referralService.getMyRewards(),
        referralService.getMyReferralCode()
      ]);

      if (rewardsResponse.success) {
        setReferralData(rewardsResponse.data);
      }

      if (codeResponse.success) {
        setReferralCode(codeResponse.data);
      }
    } catch (error) {
      console.error('Error fetching referral data:', error);
      toast({
        title: "Error",
        description: "Failed to load referral data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const shareLink = () => {
    if (navigator.share && referralCode?.shareLink) {
      navigator.share({
        title: 'Join XNRT Platform',
        text: 'Join me on XNRT Platform and start earning!',
        url: referralCode.shareLink,
      });
    } else {
      copyToClipboard(referralCode?.shareLink || '');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Referral Dashboard
          </h1>
          <p className="text-gray-300 text-lg">
            Earn rewards by referring friends to XNRT Platform
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Rewards
              </CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">
                {referralData?.summary.totalRewards || 0} XNRT
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Referrals
              </CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400">
                {referralData?.summary.totalReferrals || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Level 1 Rewards
              </CardTitle>
              <Trophy className="h-5 w-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-400">
                {referralData?.summary.levelCounts.level1 || 0}
              </div>
              <p className="text-xs text-muted-foreground">6% of deposits</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Your Referral Code
              </CardTitle>
              <Gift className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-400">
                {referralCode?.referralCode || 'Loading...'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Section */}
        <Card className="border-0 shadow-xl glass-effect">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Share Your Referral Link
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                value={referralCode?.shareLink || ''} 
                readOnly 
                className="bg-slate-800 border-slate-700"
              />
              <Button onClick={() => copyToClipboard(referralCode?.shareLink || '')} variant="outline">
                <Copy className="h-4 w-4" />
              </Button>
              <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="default">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect">
                  <DialogHeader>
                    <DialogTitle>Share Your Referral Link</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Button onClick={shareLink} className="w-full">
                      Share via Browser
                    </Button>
                    <Button 
                      onClick={() => copyToClipboard(referralCode?.shareLink || '')}
                      variant="outline" 
                      className="w-full"
                    >
                      Copy Link
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <p className="text-sm text-muted-foreground">
              Share this link with friends to earn rewards when they make their first deposit!
            </p>
          </CardContent>
        </Card>

        {/* Rewards History */}
        <Card className="border-0 shadow-xl glass-effect">
          <CardHeader>
            <CardTitle>Rewards History</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="level1">Level 1 (6%)</TabsTrigger>
                <TabsTrigger value="level2">Level 2 (3%)</TabsTrigger>
                <TabsTrigger value="level3">Level 3 (1%)</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="space-y-4">
                {referralData?.rewards.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No referral rewards yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Start referring friends to earn rewards!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {referralData?.rewards.map((reward) => (
                      <div key={reward.id} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={reward.level === 1 ? "default" : reward.level === 2 ? "secondary" : "outline"}>
                              Level {reward.level}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {reward.refereeUsername || reward.refereeEmail}
                            </span>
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
              </TabsContent>

              {[1, 2, 3].map(level => (
                <TabsContent key={level} value={`level${level}`} className="space-y-4">
                  <div className="space-y-3">
                    {referralData?.rewards
                      .filter(reward => reward.level === level)
                      .map((reward) => (
                        <div key={reward.id} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                {reward.refereeUsername || reward.refereeEmail}
                              </span>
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
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
