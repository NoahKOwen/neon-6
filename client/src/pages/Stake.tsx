import React, { useEffect, useState } from "react";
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
  const roi = ((amount * selectedTier.roiPercent) / 100).toFixed(2);
  setMessage(`✅ Staked successfully! Estimated ROI: ${roi} XNRT`);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tiersRes, stakesRes] = await Promise.all([
          API.get("/staking/tiers"),
          API.get("/staking"),
        ]);
        setTiers(tiersRes.data);
        setStakes(stakesRes.data);
      } catch (err) {
        console.error("Failed to load data:", err);
        setMessage("❌ Failed to load staking data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleStake = async () => {
    if (!selectedTierId || amount <= 0) {
      setMessage("⚠️ Please select a tier and enter a valid amount.");
      return;
    }

    const selectedTier = tiers.find((t) => t.id === selectedTierId);
    if (!selectedTier) return;

    if (amount < selectedTier.minAmount) {
      setMessage(
        `Minimum for ${selectedTier.name}: ${selectedTier.minAmount.toLocaleString()} XNRT`,
      );
      return;
    }
    if (amount > selectedTier.maxAmount) {
      setMessage(
        `Maximum for ${selectedTier.name}: ${selectedTier.maxAmount.toLocaleString()} XNRT`,
      );
      return;
    }

    try {
      await API.post("/staking", {
        tierId: selectedTierId,
        amount,
      });
      setMessage("✅ Stake created successfully.");
      setSelectedTierId(null);
      setAmount(0);

      const stakesRes = await API.get("/staking");
      setStakes(stakesRes.data);
    } catch (err: any) {
      console.error(err);
      setMessage(err.response?.data?.error || "❌ Failed to create stake.");
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center text-lg text-gray-600">
        Loading staking data...
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">📥 Stake XNRT</h2>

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
              {tier.roiPercent.toFixed(2)}% (Min:{" "}
              {tier.minAmount.toLocaleString()} XNRT)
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
          placeholder="Enter amount"
          min={
            selectedTierId
              ? tiers.find((t) => t.id === selectedTierId)?.minAmount
              : 1
          }
          max={
            selectedTierId
              ? tiers.find((t) => t.id === selectedTierId)?.maxAmount
              : undefined
          }
        />
        {selectedTierId && (
          <p className="text-xs text-gray-500 mt-1">
            Range:{" "}
            {tiers
              .find((t) => t.id === selectedTierId)
              ?.minAmount.toLocaleString()}{" "}
            -{" "}
            {tiers
              .find((t) => t.id === selectedTierId)
              ?.maxAmount.toLocaleString()}{" "}
            XNRT
          </p>
        )}
      </div>

      <button
        className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
        onClick={handleStake}
      >
        🚀 Stake
      </button>

      {message && <p className="mt-4 text-sm text-red-600">{message}</p>}

      {/* Active Stakes */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-2">📊 Your Active Stakes</h3>
        {stakes.length === 0 ? (
          <p className="text-gray-500">You have no active stakes.</p>
        ) : (
          <div className="space-y-4">
            {stakes.map((stake) => {
              const roi = (
                (stake.amount * stake.tier.roiPercent) /
                100
              ).toFixed(2);
              return (
                <div
                  key={stake.id}
                  className="border p-4 rounded shadow-sm bg-white"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium">{stake.tier.name}</h4>
                      <p className="text-sm text-gray-500">
                        {stake.amount.toLocaleString()} XNRT •{" "}
                        {stake.tier.roiPercent.toFixed(2)}% ROI
                      </p>
                      <p className="text-sm text-gray-500">
                        Est. Profit: <strong>{roi} XNRT</strong>
                      </p>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      Ends: {new Date(stake.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Stake;
