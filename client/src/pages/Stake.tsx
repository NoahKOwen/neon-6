import { useEffect, useState } from "react";
import { useToast } from "../hooks/use-toast";
import API from "../api";

interface StakingTier {
  id: number;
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
        API.get("/staking-tiers"),
        API.get("/stakes").catch(() => ({ data: [] })) // Graceful fallback for stakes
      ]);

      // Handle different response formats
      const tiersData = tiersResponse.data?.tiers || tiersResponse.data || [];
      const stakesData = stakesResponse.data?.stakes || stakesResponse.data || [];

      // Validate and set tiers
      if (Array.isArray(tiersData)) {
        setTiers(tiersData.filter(tier => 
          tier && 
          typeof tier.id === 'number' && 
          typeof tier.name === 'string' &&
          typeof tier.minAmount === 'number' &&
          typeof tier.maxAmount === 'number' &&
          typeof tier.durationDays === 'number' &&
          typeof tier.roiPercent !== 'undefined'
        ));
      }

      // Validate and set stakes
      if (Array.isArray(stakesData)) {
        setStakes(stakesData.filter(stake => 
          stake && 
          typeof stake.id === 'number' &&
          typeof stake.amount === 'number'
        ));
      }

      toast({
        title: "Data loaded successfully",
        description: `Found ${tiersData.length} tiers and ${stakesData.length} stakes`,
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
      const response = await API.get("/stakes");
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

      const response = await API.post("/staking", {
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

  const selectedTier = getSelectedTier();

  if (loading.initial) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Loading staking data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Stake XNRT</h1>
        <p className="text-gray-600">
          Choose a staking tier and amount to start earning rewards
        </p>
      </div>

      {/* Staking Form */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Create New Stake</h2>
        
        {errors.general && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 text-sm">{errors.general}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tier Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Staking Tier
            </label>
            <select
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.tierId ? 'border-red-500' : 'border-gray-300'
              }`}
              value={formData.tierId || ""}
              onChange={(e) => handleTierChange(e.target.value)}
              disabled={loading.submitting}
            >
              <option value="">-- Choose a Tier --</option>
              {tiers.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.name} - {tier.durationDays} days @ {Number(tier.roiPercent).toFixed(2)}%
                </option>
              ))}
            </select>
            {errors.tierId && (
              <p className="mt-1 text-sm text-red-600">{errors.tierId}</p>
            )}
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (XNRT)
            </label>
            <input
              type="number"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.amount ? 'border-red-500' : 'border-gray-300'
              }`}
              value={formData.amount || ""}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="Enter amount"
              min={selectedTier?.minAmount || 1}
              max={selectedTier?.maxAmount}
              disabled={loading.submitting}
            />
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
            )}
            {selectedTier && (
              <p className="mt-1 text-xs text-gray-500">
                Range: {selectedTier.minAmount.toLocaleString()} - {selectedTier.maxAmount.toLocaleString()} XNRT
              </p>
            )}
          </div>
        </div>

        {/* Stake Preview */}
        {selectedTier && formData.amount > 0 && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="text-sm font-medium text-blue-900 mb-3">Stake Preview</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-blue-700">Tier</p>
                <p className="font-medium text-blue-900">{selectedTier.name}</p>
              </div>
              <div>
                <p className="text-blue-700">Duration</p>
                <p className="font-medium text-blue-900">{selectedTier.durationDays} days</p>
              </div>
              <div>
                <p className="text-blue-700">ROI</p>
                <p className="font-medium text-blue-900">{Number(selectedTier.roiPercent).toFixed(2)}%</p>
              </div>
              <div>
                <p className="text-blue-700">Expected Rewards</p>
                <p className="font-medium text-blue-900">
                  {calculateROI(formData.amount, Number(selectedTier.roiPercent)).toLocaleString()} XNRT
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading.submitting || !formData.tierId || !formData.amount}
            className={`w-full md:w-auto px-6 py-2 rounded-md font-medium ${
              loading.submitting || !formData.tierId || !formData.amount
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
            }`}
          >
            {loading.submitting ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating Stake...</span>
              </div>
            ) : (
              'Create Stake'
            )}
          </button>
        </div>
      </div>

      {/* Active Stakes */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Your Active Stakes</h2>
          <button
            onClick={refreshStakes}
            disabled={loading.refreshing}
            className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {loading.refreshing ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-600"></div>
                <span>Refreshing...</span>
              </div>
            ) : (
              'Refresh'
            )}
          </button>
        </div>

        {stakes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stakes.map((stake) => (
              <div key={stake.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{stake.tierName}</h3>
                    <p className="text-sm text-gray-500">{stake.durationDays} days</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    stake.status === 'active' ? 'bg-green-100 text-green-800' :
                    stake.status === 'matured' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {stake.status}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-medium">{stake.amount.toLocaleString()} XNRT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">ROI:</span>
                    <span className="font-medium">{Number(stake.roiPercent).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Rewards:</span>
                    <span className="font-medium text-green-600">
                      {calculateROI(stake.amount, Number(stake.roiPercent)).toLocaleString()} XNRT
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Maturity Date:</span>
                    <span className="font-medium">
                      {calculateMaturityDate(stake.startDate, stake.durationDays)}
                    </span>
                  </div>
                </div>

                {stake.status === 'matured' && stake.claimStatus !== 'claimed' && (
                  <button className="w-full mt-3 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500">
                    Claim Rewards
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No active stakes found</p>
            <p className="text-sm text-gray-400 mt-1">Create your first stake above to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stake;