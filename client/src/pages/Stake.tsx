import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface StakingTier {
  id: number;
  name: string;
  duration: number;
  roi: number;
  minAmount: number;
}

interface Stake {
  id: number;
  amount: number;
  startDate: string;
  endDate: string;
  roi: number;
  tier: StakingTier;
}

export default function Stake() {
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [loading, setLoading] = useState(true);
  const [stakeLoading, setStakeLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [stakeAmount, setStakeAmount] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const [tiersRes, stakesRes] = await Promise.all([
        fetch("/api/staking/tiers"),
        fetch("/api/staking", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (tiersRes.ok) {
        const tiersData = await tiersRes.json();
        setTiers(tiersData);
      }

      if (stakesRes.ok) {
        const stakesData = await stakesRes.json();
        setStakes(stakesData);
      }
    } catch (error) {
      setMessage("Failed to fetch staking data");
    } finally {
      setLoading(false);
    }
  };

  const createStake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTier || !stakeAmount) return;

    setStakeLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/staking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tierId: selectedTier,
          amount: parseFloat(stakeAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Stake created successfully!");
        setSelectedTier(null);
        setStakeAmount("");
        fetchData();
      } else {
        setMessage(data.error || "Failed to create stake");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setStakeLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Staking</h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {message && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              {message}
            </div>
          )}

          {/* Staking Tiers */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              Available Staking Tiers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedTier === tier.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedTier(tier.id)}
                >
                  <h3 className="font-medium text-gray-900">{tier.name}</h3>
                  <p className="text-sm text-gray-600">
                    Duration: {tier.duration} days
                  </p>
                  <p className="text-sm text-gray-600">ROI: {tier.roi}%</p>
                  <p className="text-sm text-gray-600">
                    Min: {tier.minAmount} XNRT
                  </p>
                </div>
              ))}
            </div>

            {/* Stake Form */}
            <form onSubmit={createStake} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Stake Amount (XNRT)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter amount to stake"
                />
              </div>

              <button
                type="submit"
                disabled={stakeLoading || !selectedTier || !stakeAmount}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {stakeLoading ? "Creating Stake..." : "Create Stake"}
              </button>
            </form>
          </div>

          {/* Active Stakes */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Your Active Stakes</h2>
            {stakes.length === 0 ? (
              <p className="text-gray-600">No active stakes found.</p>
            ) : (
              <div className="space-y-4">
                {stakes.map((stake) => {
                  const startDate = new Date(stake.startDate);
                  const endDate = new Date(stake.endDate);
                  const now = new Date();
                  const isActive = now < endDate;
                  const progress = isActive
                    ? ((now.getTime() - startDate.getTime()) /
                        (endDate.getTime() - startDate.getTime())) *
                      100
                    : 100;

                  return (
                    <div key={stake.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {stake.tier.name}
                          </h3>
                          <p className="text-gray-600">
                            Amount: {stake.amount} XNRT
                          </p>
                          <p className="text-gray-600">ROI: {stake.roi}%</p>
                        </div>
                        <div className="text-right">
                          <div
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {isActive ? "Active" : "Completed"}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {startDate.toLocaleDateString()} -{" "}
                            {endDate.toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
