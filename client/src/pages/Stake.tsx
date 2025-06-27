import { useEffect, useState } from "react";
import API from "../api";

interface StakingTier {
  id: number;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  roiPercent: number;
}

interface Stake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  tier: StakingTier;
}

const Stake: React.FC = () => {
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [selectedTierId, setSelectedTierId] = useState<number | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tiersRes, stakesRes] = await Promise.all([
          API.get("/staking-tiers"),
          API.get("/stakes"),
        ]);
        setTiers(tiersRes.data?.tiers || tiersRes.data || []);
        setStakes(stakesRes.data?.stakes || stakesRes.data || []);
      } catch (err) {
        console.error("Failed to load data:", err);
        setMessage("Failed to load staking data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleStake = async () => {
    if (!selectedTierId || amount <= 0) {
      setMessage("Please select a tier and enter a valid amount.");
      return;
    }

    const selectedTier = tiers.find((t) => t.id === selectedTierId);
    if (selectedTier) {
      if (selectedTier.minAmount && amount < selectedTier.minAmount) {
        setMessage(
          `Minimum amount for ${selectedTier.name} is ${selectedTier.minAmount} XNRT`,
        );
        return;
      }
      if (selectedTier.maxAmount && amount > selectedTier.maxAmount) {
        setMessage(
          `Maximum amount for ${selectedTier.name} is ${selectedTier.maxAmount} XNRT`,
        );
        return;
      }
    }

    try {
      const res = await API.post("/stake", {
        tierId: selectedTierId,
        amount,
      });
      setMessage("Stake created successfully.");
      setSelectedTierId(null);
      setAmount(0);

      // Refresh stakes
      const stakesRes = await API.get("/stakes");
      setStakes(stakesRes.data?.stakes || stakesRes.data || []);
    } catch (err: any) {
      console.error(err);
      setMessage(err.response?.data?.error || "Failed to create stake.");
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Stake XNRT</h2>

      <div className="mb-4">
        <label className="block mb-2">Select Tier:</label>
        <select
          className="w-full border rounded p-2"
          value={selectedTierId || ""}
          onChange={(e) => setSelectedTierId(Number(e.target.value))}
        >
          <option value="">-- Choose a Tier --</option>
          {tiers.map((tier) => (
            <option key={tier.id} value={tier.id}>
              {tier.name} - {tier.durationDays} days @{" "}
              {Number(tier.roiPercent || 0).toFixed(2)}% (Min:{" "}
              {(tier.minAmount || 0).toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block mb-2">Amount (XNRT):</label>
        <input
          type="number"
          value={amount || ""}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full border rounded p-2"
          min={
            selectedTierId
              ? tiers.find((t) => t.id === selectedTierId)?.minAmount || 1
              : 1
          }
          max={
            selectedTierId
              ? tiers.find((t) => t.id === selectedTierId)?.maxAmount
              : undefined
          }
          placeholder={
            selectedTierId
              ? `Min: ${(tiers.find((t) => t.id === selectedTierId)?.minAmount || 0).toLocaleString()} XNRT`
              : "Enter amount"
          }
        />
        {selectedTierId && (
          <p className="text-xs text-gray-500 mt-1">
            Range:{" "}
            {(
              tiers.find((t) => t.id === selectedTierId)?.minAmount || 0
            ).toLocaleString()}{" "}
            -{" "}
            {(
              tiers.find((t) => t.id === selectedTierId)?.maxAmount || 0
            ).toLocaleString()}{" "}
            XNRT
          </p>
        )}
      </div>

      <button
        className="bg-blue-600 text-white py-2 px-4 rounded"
        onClick={handleStake}
      >
        Stake
      </button>

      {message && <p className="mt-4 text-sm text-red-600">{message}</p>}

      {/* Active Stakes */}
      <div className="mt-8">
        <h3 className="text-lg font-bold mb-4">Your Active Stakes</h3>
        {Array.isArray(stakes) && stakes.length > 0 ? (
          <div className="space-y-4">
            {stakes.map((stake) => (
              <div key={stake.id} className="border p-4 rounded">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">{stake.tier.name}</h4>
                    <p className="text-sm text-gray-500">
                      {stake.amount.toLocaleString()} XNRT •{" "}
                      {Number(stake.tier.roiPercent).toFixed(2)}% ROI
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      Ends: {new Date(stake.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No active stakes found</p>
        )}
      </div>
    </div>
  );
};

export default Stake;
