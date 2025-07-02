import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calculator, TrendingUp, Info } from 'lucide-react';
// import ROICalculator from '@/components/ROICalculator'; // Temporarily commented out
import { useToast } from '@/hooks/use-toast';
// import type { StakingTierData } from '@/utils/roiCalculator'; // Temporarily commented out
type StakingTierData = any; // Temporary fix

interface APIResponse {
  success: boolean;
  data: {
    tiers: Array<{
      id: string;
      name: string;
      durationDays: number;
      dailyRate: number;
      minXNRT: number;
      maxXNRT: number;
      isActive: boolean;
    }>;
  };
}

export default function ROICalculatorPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const navigate = (path: string) => setLocation(path);

  // Fetch staking tiers
  const { data: tiersData, isLoading, error } = useQuery<APIResponse>({
    queryKey: ['/api/unified/staking-tiers'],
    retry: 2,
  });

  // Transform API data to match ROI calculator interface
  const stakingTiers: StakingTierData[] = tiersData?.data?.tiers?.map(tier => ({
    id: tier.id,
    name: tier.name,
    durationDays: tier.durationDays,
    dailyPer10K: tier.dailyRate,
    minXNRT: tier.minXNRT,
    maxXNRT: tier.maxXNRT,
    usdtMin: tier.minXNRT / 100, // Convert XNRT to USDT
    usdtMax: tier.maxXNRT / 100
  })) || [];

  const handleStakeClick = (tier: StakingTierData, amount: number) => {
    // Store the stake details and navigate to staking page
    localStorage.setItem('selectedStake', JSON.stringify({
      tierId: tier.id,
      tierName: tier.name,
      amount: amount
    }));
    
    toast({
      title: "Redirecting to Staking",
      description: `Ready to stake ${amount.toLocaleString()} XNRT in ${tier.name} tier`,
    });
    
    navigate('/stake');
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <div className="text-red-500 mb-4">
              <Calculator className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Unable to Load Calculator</h3>
            <p className="text-muted-foreground mb-4">
              Failed to fetch staking tiers. Please try refreshing the page.
            </p>
            <Button onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Calculator className="h-8 w-8 text-primary" />
              XNRT Staking ROI Calculator
            </h1>
            <p className="text-muted-foreground mt-1">
              Calculate your potential returns with real-time rates and fees
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="flex items-center gap-2">
          <TrendingUp className="h-3 w-3" />
          Live Calculator
        </Badge>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-500" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">1 USDT = 100 XNRT</div>
            <div className="text-sm text-muted-foreground">Fixed conversion rate</div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Platform Fee
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">1.25%</div>
            <div className="text-sm text-muted-foreground">Applied to total returns</div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50/50 dark:bg-purple-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Calculator className="h-4 w-4 text-purple-500" />
              Available Tiers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {isLoading ? '...' : stakingTiers.length}
            </div>
            <div className="text-sm text-muted-foreground">Active staking options</div>
          </CardContent>
        </Card>
      </div>

      {/* ROI Calculator */}
      {/* <ROICalculator
        tiers={stakingTiers}
        onStakeClick={handleStakeClick}
        className="mb-8"
      /> */}
      <div className="bg-muted p-8 rounded-lg text-center mb-8">
        <p className="text-muted-foreground">ROI Calculator temporarily unavailable</p>
      </div>

      {/* Tier Overview */}
      {!isLoading && stakingTiers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              All Available Tiers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stakingTiers.map((tier) => (
                <div
                  key={tier.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => {
                    // Scroll to calculator and pre-select this tier
                    const calculator = document.querySelector('[class*="ROICalculator"]');
                    if (calculator) {
                      calculator.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{tier.name}</h3>
                    <Badge variant="outline">{tier.durationDays} days</Badge>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>Daily Rate: {tier.dailyPer10K}/10K</div>
                    <div>Min: {tier.minXNRT.toLocaleString()} XNRT</div>
                    <div>Max: {tier.maxXNRT.toLocaleString()} XNRT</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          Ready to stake? Use the calculator above to find your optimal investment strategy.
        </p>
        <div className="flex justify-center gap-4 mt-4">
          <Button variant="outline" onClick={() => navigate('/stake')}>
            Go to Staking
          </Button>
          <Button variant="outline" onClick={() => navigate('/staking-dashboard')}>
            View My Stakes
          </Button>
        </div>
      </div>
    </div>
  );
}