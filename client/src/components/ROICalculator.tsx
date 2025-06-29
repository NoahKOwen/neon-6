import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, DollarSign, Clock, Target, Award } from 'lucide-react';
import {
  calculateStakingReturns,
  validateStakeAmount,
  formatCurrency,
  usdtToXnrt,
  xnrtToUsdt,
  recommendTier,
  type StakingTierData,
  type ROICalculationResult
} from '@/utils/roiCalculator';

interface ROICalculatorProps {
  tiers: StakingTierData[];
  onStakeClick?: (tier: StakingTierData, amount: number) => void;
  className?: string;
}

type CurrencyType = 'USDT' | 'XNRT';

export default function ROICalculator({ tiers, onStakeClick, className = '' }: ROICalculatorProps) {
  const [selectedTier, setSelectedTier] = useState<StakingTierData | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<CurrencyType>('XNRT');
  const [calculation, setCalculation] = useState<ROICalculationResult | null>(null);
  const [validation, setValidation] = useState<{ isValid: boolean; message?: string }>({ isValid: true });

  // Set default tier when tiers load
  useEffect(() => {
    if (tiers.length > 0 && !selectedTier) {
      setSelectedTier(tiers[0]);
    }
  }, [tiers, selectedTier]);

  // Calculate ROI when inputs change
  useEffect(() => {
    if (selectedTier && amount && parseFloat(amount) > 0) {
      const numAmount = parseFloat(amount);
      const xnrtAmount = currency === 'USDT' ? usdtToXnrt(numAmount) : numAmount;
      
      // Validate amount
      const validationResult = validateStakeAmount(numAmount, selectedTier, currency);
      setValidation(validationResult);

      if (validationResult.isValid) {
        const result = calculateStakingReturns(xnrtAmount, selectedTier.durationDays, selectedTier.dailyPer10K);
        setCalculation(result);
      } else {
        setCalculation(null);
      }
    } else {
      setCalculation(null);
      setValidation({ isValid: true });
    }
  }, [selectedTier, amount, currency]);

  // Get recommended tier based on amount
  const recommendedTier = useMemo(() => {
    if (amount && parseFloat(amount) > 0) {
      return recommendTier(parseFloat(amount), selectedTier?.durationDays || 30, tiers, currency);
    }
    return null;
  }, [amount, selectedTier, tiers, currency]);

  const handleTierChange = (tierId: string) => {
    const tier = tiers.find(t => t.id === tierId);
    if (tier) setSelectedTier(tier);
  };

  const handleCurrencySwitch = (newCurrency: CurrencyType) => {
    if (amount && parseFloat(amount) > 0) {
      const currentAmount = parseFloat(amount);
      if (currency === 'USDT' && newCurrency === 'XNRT') {
        setAmount((currentAmount * 100).toString());
      } else if (currency === 'XNRT' && newCurrency === 'USDT') {
        setAmount((currentAmount / 100).toString());
      }
    }
    setCurrency(newCurrency);
  };

  const handleStakeNow = () => {
    if (selectedTier && amount && calculation && validation.isValid && onStakeClick) {
      const xnrtAmount = currency === 'USDT' ? usdtToXnrt(parseFloat(amount)) : parseFloat(amount);
      onStakeClick(selectedTier, xnrtAmount);
    }
  };

  if (tiers.length === 0) {
    return (
      <Card className={`${className} animate-pulse`}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading staking tiers...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${className} bg-gradient-to-br from-background via-background to-primary/5 border-primary/20`}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Calculator className="h-6 w-6 text-primary" />
          XNRT Staking ROI Calculator
          <Badge variant="secondary" className="ml-auto">
            Live Rates
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Input Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Tier Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Target className="h-4 w-4" />
              Staking Tier
            </Label>
            <Select value={selectedTier?.id || ''} onValueChange={handleTierChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a tier" />
              </SelectTrigger>
              <SelectContent>
                {tiers.map((tier) => (
                  <SelectItem key={tier.id} value={tier.id}>
                    {tier.name} ({tier.durationDays} days)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Stake Amount
            </Label>
            <div className="flex">
              <Input
                type="number"
                placeholder={`Enter ${currency} amount`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`rounded-r-none ${!validation.isValid ? 'border-red-500' : ''}`}
              />
              <Button
                type="button"
                variant="outline"
                className="rounded-l-none border-l-0 px-3"
                onClick={() => handleCurrencySwitch(currency === 'USDT' ? 'XNRT' : 'USDT')}
              >
                {currency}
              </Button>
            </div>
            {!validation.isValid && validation.message && (
              <p className="text-sm text-red-500">{validation.message}</p>
            )}
          </div>

          {/* Currency Converter */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">
              Conversion Rate
            </Label>
            <div className="p-3 bg-muted/50 rounded-lg text-sm">
              <div className="font-medium">1 USDT = 100 XNRT</div>
              {amount && parseFloat(amount) > 0 && (
                <div className="text-muted-foreground">
                  {currency === 'USDT' 
                    ? `${formatCurrency(usdtToXnrt(parseFloat(amount)))}` 
                    : `${formatCurrency(xnrtToUsdt(parseFloat(amount)), 'USDT')}`
                  }
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tier Information */}
        {selectedTier && (
          <div className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Duration</div>
                <div className="font-medium flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {selectedTier.durationDays} days
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Daily Rate</div>
                <div className="font-medium">{selectedTier.dailyPer10K}/10K</div>
              </div>
              <div>
                <div className="text-muted-foreground">Min Stake</div>
                <div className="font-medium">{formatCurrency(selectedTier.minXNRT)}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Max Stake</div>
                <div className="font-medium">{formatCurrency(selectedTier.maxXNRT)}</div>
              </div>
            </div>
          </div>
        )}

        {/* ROI Calculation Results */}
        {calculation && validation.isValid && (
          <div className="space-y-4">
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Earnings Breakdown */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Earnings Breakdown
                </h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Initial Stake:</span>
                    <span className="font-medium">{formatCurrency(currency === 'USDT' ? parseFloat(amount) : parseFloat(amount), currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Earnings at Maturity:</span>
                    <span className="font-medium text-green-600">{formatCurrency(calculation.earningAtMaturity)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Return:</span>
                    <span className="font-medium">{formatCurrency(calculation.totalReturn)}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>Platform Fee (1.25%):</span>
                    <span className="font-medium">-{formatCurrency(calculation.fee)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Net Received:</span>
                    <span className="text-primary">{formatCurrency(calculation.netReceived)}</span>
                  </div>
                </div>
              </div>

              {/* ROI Summary */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  ROI Summary
                </h3>
                
                <div className="space-y-3">
                  <div className="p-4 bg-gradient-to-r from-green-500/10 to-primary/10 rounded-lg border border-green-500/20">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {calculation.roiPercent.toFixed(2)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Total ROI After Fees</div>
                    </div>
                  </div>
                  
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Net Profit:</span>
                      <span className="font-medium text-green-600">{formatCurrency(calculation.roiAfterFee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Daily Earnings:</span>
                      <span className="font-medium">{formatCurrency(calculation.earningAtMaturity / selectedTier!.durationDays)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendation */}
            {recommendedTier && recommendedTier.id !== selectedTier?.id && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <Target className="h-4 w-4 text-amber-500 mt-0.5" />
                  <div>
                    <div className="font-medium text-amber-700">Recommendation</div>
                    <div className="text-sm text-amber-600">
                      For your stake amount, consider the <strong>{recommendedTier.name}</strong> tier 
                      ({recommendedTier.durationDays} days) for potentially better returns.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Button */}
            {onStakeClick && (
              <Button
                onClick={handleStakeNow}
                className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                size="lg"
              >
                Stake {formatCurrency(currency === 'USDT' ? usdtToXnrt(parseFloat(amount)) : parseFloat(amount))} Now
              </Button>
            )}
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
          <strong>Disclaimer:</strong> Calculations are estimates based on current rates. 
          Actual returns may vary. Platform fee of 1.25% applies to total returns. 
          Staking involves risk and rewards are not guaranteed.
        </div>
      </CardContent>
    </Card>
  );
}