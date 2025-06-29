
import { useEffect, useState } from "react";
import { useToast } from "../hooks/use-toast";
import API from "../api";
import { Zap, TrendingUp, Clock, DollarSign, Target, Sparkles, Star, Crown, Gem, RefreshCw } from "lucide-react";

interface StakingTier {
  id: string | number;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  roiPercent: number;
}

interface UserStake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  status: string;
  claimStatus?: string;
  tierName: string;
  roiPercent: number;
  durationDays: number;
}

interface StakeFormData {
  tierId: number | null;
  amount: number;
}

interface StakeFormErrors {
  tierId?: string;
  amount?: string;
  general?: string;
}

const Stake: React.FC = () => {
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [stakes, setStakes] = useState<UserStake[]>([]);
  const [formData, setFormData] = useState<StakeFormData>({
    tierId: null,
    amount: 0,
  });
  const [errors, setErrors] = useState<StakeFormErrors>({});
  const [loading, setLoading] = useState({
    initial: true,
    submitting: false,
    refreshing: false,
  });
  const { toast } = useToast();

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(prev => ({ ...prev, initial: true }));
      
      const [tiersResponse, stakesResponse] = await Promise.all([
        API.get("/unified/staking-tiers"),
        API.get("/unified/staking").catch(() => ({ data: [] }))
      ]);

      // Handle unified API response format
      const rawTiersData = tiersResponse.data?.success ? tiersResponse.data.data.tiers : (tiersResponse.data?.tiers || tiersResponse.data || []);
      const stakesData = stakesResponse.data?.success ? stakesResponse.data.data.positions : (stakesResponse.data?.stakes || stakesResponse.data || []);

      // Transform API data to frontend format
      let transformedTiers = [];
      if (Array.isArray(rawTiersData)) {
        transformedTiers = rawTiersData
          .filter(tier => tier && tier.isActive)
          .map(tier => ({
            id: tier.id,
            name: tier.name,
            minAmount: tier.minXNRT || tier.minAmount || 0,
            maxAmount: tier.maxXNRT || tier.maxAmount || 0,
            durationDays: tier.durationDays || 0,
            roiPercent: tier.dailyRate || tier.roiPercent || 0
          }))
          .filter(tier => 
            tier.name && 
            tier.minAmount >= 0 && 
            tier.maxAmount > 0 && 
            tier.durationDays > 0
          );
        
        setTiers(transformedTiers);
        console.log('Transformed tiers:', transformedTiers);
      }

      // Transform and set stakes data
      if (Array.isArray(stakesData)) {
        const transformedStakes = stakesData
          .filter(stake => stake && stake.id)
          .map(stake => ({
            id: stake.id,
            amount: stake.amount || 0,
            startDate: stake.startDate || stake.createdAt,
            endDate: stake.endDate || stake.maturesAt,
            status: stake.status || 'active',
            claimStatus: stake.claimStatus || stake.status,
            tierName: stake.tierName || stake.planName || 'Unknown',
            roiPercent: stake.roiPercent || stake.expectedReturn || 0,
            durationDays: stake.durationDays || 0
          }));
        
        setStakes(transformedStakes);
        console.log('Transformed stakes:', transformedStakes);
      }

      const tierCount = Array.isArray(rawTiersData) ? rawTiersData.length : 0;
      const stakeCount = Array.isArray(stakesData) ? stakesData.length : 0;
      
      toast({
        title: "Data loaded successfully",
        description: `Found ${tierCount} tiers and ${stakeCount} stakes`,
      });

    } catch (error) {
      console.error("Failed to load initial data:", error);
      toast({
        title: "Error loading data",
        description: "Failed to load staking tiers and stakes. Please refresh the page.",
        variant: "destructive",
      });
      setErrors({ general: "Failed to load staking data" });
    } finally {
      setLoading(prev => ({ ...prev, initial: false }));
    }
  };

  const refreshStakes = async () => {
    try {
      setLoading(prev => ({ ...prev, refreshing: true }));
      const response = await API.get("/unified/staking");
      const stakesData = response.data?.stakes || response.data || [];
      
      if (Array.isArray(stakesData)) {
        setStakes(stakesData.filter(stake => 
          stake && 
          typeof stake.id === 'number' &&
          typeof stake.amount === 'number'
        ));
      }
    } catch (error) {
      console.error("Failed to refresh stakes:", error);
      toast({
        title: "Error refreshing stakes",
        description: "Failed to refresh your stakes data",
        variant: "destructive",
      });
    } finally {
      setLoading(prev => ({ ...prev, refreshing: false }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: StakeFormErrors = {};

    if (!formData.tierId) {
      newErrors.tierId = "Please select a staking tier";
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Please enter a valid amount";
    } else if (formData.tierId) {
      const selectedTier = tiers.find(t => t.id === formData.tierId);
      if (selectedTier) {
        if (formData.amount < selectedTier.minAmount) {
          newErrors.amount = `Minimum amount is ${selectedTier.minAmount.toLocaleString()} XNRT`;
        } else if (formData.amount > selectedTier.maxAmount) {
          newErrors.amount = `Maximum amount is ${selectedTier.maxAmount.toLocaleString()} XNRT`;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(prev => ({ ...prev, submitting: true }));
      setErrors({});

      const response = await API.post("/unified/stake", {
        tierId: formData.tierId,
        amount: formData.amount,
      });

      if (response.data) {
        toast({
          title: "Stake created successfully!",
          description: `Staked ${formData.amount.toLocaleString()} XNRT successfully`,
        });

        // Reset form
        setFormData({ tierId: null, amount: 0 });
        
        // Refresh stakes
        await refreshStakes();
      }

    } catch (error: any) {
      console.error("Stake creation failed:", error);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          "Failed to create stake";
      
      toast({
        title: "Stake creation failed",
        description: errorMessage,
        variant: "destructive",
      });
      
      setErrors({ general: errorMessage });
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleTierChange = (tierId: string) => {
    const tierIdNum = tierId ? parseInt(tierId) : null;
    setFormData(prev => ({ ...prev, tierId: tierIdNum }));
    setErrors(prev => ({ ...prev, tierId: undefined }));
  };

  const handleAmountChange = (amount: string) => {
    const amountNum = amount ? parseFloat(amount) : 0;
    setFormData(prev => ({ ...prev, amount: amountNum }));
    setErrors(prev => ({ ...prev, amount: undefined }));
  };

  const calculateROI = (amount: number, roiPercent: number): number => {
    return Math.floor((amount * roiPercent) / 100);
  };

  const calculateMaturityDate = (startDate: string, durationDays: number): string => {
    const start = new Date(startDate);
    const maturity = new Date(start.getTime() + (durationDays * 24 * 60 * 60 * 1000));
    return maturity.toLocaleDateString();
  };

  const getSelectedTier = (): StakingTier | null => {
    return formData.tierId ? tiers.find(t => t.id === formData.tierId) || null : null;
  };

  const getTierIcon = (tierName: string) => {
    if (tierName.toLowerCase().includes('premium') || tierName.toLowerCase().includes('gold')) {
      return <Crown className="w-5 h-5 text-yellow-500" />;
    }
    if (tierName.toLowerCase().includes('diamond') || tierName.toLowerCase().includes('platinum')) {
      return <Gem className="w-5 h-5 text-purple-500" />;
    }
    if (tierName.toLowerCase().includes('elite') || tierName.toLowerCase().includes('pro')) {
      return <Star className="w-5 h-5 text-blue-500" />;
    }
    return <Zap className="w-5 h-5 text-green-500" />;
  };

  const selectedTier = getSelectedTier();

  if (loading.initial) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="card-modern p-8 text-center animate-pulse-slow">
            <div className="animate-glow rounded-full h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"></div>
            <h3 className="text-xl font-semibold text-gradient-blue mb-2">Loading Staking Universe</h3>
            <p className="text-gray-600 dark:text-gray-300">Initializing your staking interface...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container min-h-screen">
      <div className="max-w-7xl mx-auto p-6 space-y-8 relative z-10">
        
        {/* Animated Header */}
        <div className="page-header">
          <div className="animate-float">
            <h1 className="page-title flex items-center justify-center gap-4">
              <Sparkles className="w-12 h-12 text-yellow-400 animate-pulse" />
              Stake XNRT
              <TrendingUp className="w-12 h-12 text-green-400 animate-bounce" />
            </h1>
          </div>
          <p className="page-subtitle">
            Transform your XNRT into yield-generating assets with our advanced staking protocols
          </p>
        </div>

        {/* Staking Form */}
        <div className="card-gradient animate-fade-in-up">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl animate-glow">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gradient">Initialize New Stake</h2>
          </div>
          
          {errors.general && (
            <div className="mb-6 p-4 bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-800 rounded-xl animate-shake">
              <p className="text-red-700 dark:text-red-300 text-sm font-medium">{errors.general}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Tier Selection */}
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                Choose Your Staking Tier
              </label>
              <select
                className={`input-modern w-full ${
                  errors.tierId ? 'border-red-500 focus:ring-red-500/30' : ''
                }`}
                value={formData.tierId || ""}
                onChange={(e) => handleTierChange(e.target.value)}
                disabled={loading.submitting}
              >
                <option value="">🎯 Select Your Tier</option>
                {tiers.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.name} • {tier.durationDays}d @ {Number(tier.roiPercent).toFixed(2)}% ROI
                  </option>
                ))}
              </select>
              {errors.tierId && (
                <p className="text-red-500 text-sm font-medium animate-bounce">{errors.tierId}</p>
              )}
            </div>

            {/* Amount Input */}
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                Staking Amount (XNRT)
              </label>
              <input
                type="number"
                className={`input-modern w-full ${
                  errors.amount ? 'border-red-500 focus:ring-red-500/30' : ''
                }`}
                value={formData.amount || ""}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="Enter your stake amount"
                min={selectedTier?.minAmount || 1}
                max={selectedTier?.maxAmount}
                disabled={loading.submitting}
              />
              {errors.amount && (
                <p className="text-red-500 text-sm font-medium animate-bounce">{errors.amount}</p>
              )}
              {selectedTier && (
                <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                    💰 Range: {selectedTier.minAmount.toLocaleString()} - {selectedTier.maxAmount.toLocaleString()} XNRT
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stake Preview */}
          {selectedTier && formData.amount > 0 && (
            <div className="mt-8 p-6 bg-gradient-to-r from-green-100 via-blue-100 to-purple-100 dark:from-green-900/20 dark:via-blue-900/20 dark:to-purple-900/20 border border-green-200 dark:border-green-800 rounded-2xl animate-pulse-glow">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-bold text-gradient-green">Stake Preview</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {getTierIcon(selectedTier.name)}
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Tier</p>
                  </div>
                  <p className="font-bold text-gray-900 dark:text-gray-100">{selectedTier.name}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Duration</p>
                  </div>
                  <p className="font-bold text-gray-900 dark:text-gray-100">{selectedTier.durationDays} days</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-purple-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">ROI</p>
                  </div>
                  <p className="font-bold text-purple-600 dark:text-purple-400">{Number(selectedTier.roiPercent).toFixed(2)}%</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Rewards</p>
                  </div>
                  <p className="font-bold text-green-600 dark:text-green-400">
                    {calculateROI(formData.amount, Number(selectedTier.roiPercent)).toLocaleString()} XNRT
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8">
            <button
              onClick={handleSubmit}
              disabled={loading.submitting || !formData.tierId || !formData.amount}
              className={`btn-primary w-full md:w-auto ${
                loading.submitting || !formData.tierId || !formData.amount
                  ? 'opacity-50 cursor-not-allowed transform-none hover:scale-100 hover:translate-y-0'
                  : 'interactive-hover'
              }`}
            >
              {loading.submitting ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Initializing Stake...</span>
                  <Zap className="w-5 h-5 animate-pulse" />
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <Sparkles className="w-5 h-5" />
                  <span>Deploy Stake</span>
                  <TrendingUp className="w-5 h-5" />
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Active Stakes */}
        <div className="card-gradient animate-fade-in-up animation-delay-300">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl animate-glow">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gradient">Active Stakes Portfolio</h2>
            </div>
            <button
              onClick={refreshStakes}
              disabled={loading.refreshing}
              className="btn-secondary flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading.refreshing ? 'animate-spin' : ''}`} />
              {loading.refreshing ? 'Syncing...' : 'Refresh'}
            </button>
          </div>

          {stakes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {stakes.map((stake, index) => (
                <div 
                  key={stake.id} 
                  className={`card-modern card-hover animate-fade-in-up ${
                    index % 3 === 0 ? '' : index % 3 === 1 ? 'animation-delay-300' : 'animation-delay-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      {getTierIcon(stake.tierName)}
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-gray-100">{stake.tierName}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{stake.durationDays} days</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      stake.status === 'active' ? 'status-approved bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                      stake.status === 'matured' ? 'status-pending bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {stake.status === 'active' ? '🟢 Active' : stake.status === 'matured' ? '💎 Matured' : stake.status}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-xl">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Staked Amount:</span>
                      <span className="font-bold text-gray-900 dark:text-gray-100">{stake.amount.toLocaleString()} XNRT</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">ROI Rate:</span>
                      <span className="font-bold text-purple-600 dark:text-purple-400">{Number(stake.roiPercent).toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Expected Rewards:</span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        {calculateROI(stake.amount, Number(stake.roiPercent)).toLocaleString()} XNRT
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-xl">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Maturity Date:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">
                        {calculateMaturityDate(stake.startDate, stake.durationDays)}
                      </span>
                    </div>
                  </div>

                  {stake.status === 'matured' && stake.claimStatus !== 'claimed' && (
                    <button className="w-full mt-4 btn-primary bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                      <div className="flex items-center justify-center gap-2">
                        <Gem className="w-4 h-4" />
                        Claim Rewards
                        <Sparkles className="w-4 h-4 animate-pulse" />
                      </div>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="animate-float mb-6">
                <div className="mx-auto w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center animate-glow">
                  <Target className="w-12 h-12 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gradient mb-2">No Active Stakes</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Start your staking journey and watch your XNRT grow</p>
              <div className="flex items-center justify-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                <Sparkles className="w-4 h-4" />
                <span>Create your first stake above to begin earning rewards</span>
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Stake;
