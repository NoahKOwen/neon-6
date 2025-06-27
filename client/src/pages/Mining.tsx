import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Clock, DollarSign, Target, TrendingUp, Zap } from "lucide-react";

interface MiningSession {
  id: number;
  startTime: string;
  endTime: string;
  baseReward: number;
  adBoostPercent: number;
  totalReward: number;
  status: string;
  timeRemaining: number;
  isCompleted: boolean;
  canClaim: boolean;
}

interface MiningStatus {
  hasActiveMining: boolean;
  session?: MiningSession;
  message?: string;
}

export default function Mining() {
  const [status, setStatus] = useState<MiningStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchMiningStatus();
  }, [navigate]);

  // Auto-refresh timer every second
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (status?.hasActiveMining && status.session && !status.session.isCompleted) {
      setTimeLeft(status.session.timeRemaining);
      
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = Math.max(0, prev - 1);
          if (newTime === 0) {
            fetchMiningStatus(); // Refresh status when timer hits 0
          }
          return newTime;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status?.hasActiveMining, status?.session?.isCompleted]);

  const fetchMiningStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/mining/status", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      } else {
        setMessage("Failed to fetch mining status");
      }
    } catch (error) {
      setMessage("Failed to fetch mining status");
    } finally {
      setLoading(false);
    }
  };

  const startMining = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/mining/start", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Mining session started!");
        fetchMiningStatus();
      } else {
        setMessage(data.error || "Failed to start mining");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const watchAd = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/mining/ad", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Ad watched! +10% mining boost applied");
        fetchMiningStatus();
      } else {
        setMessage(data.error || "Failed to watch ad");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const claimRewards = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/mining/claim", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(`Claimed ${data.reward.totalReward} XNRT!`);
        fetchMiningStatus();
      } else {
        setMessage(data.error || "Failed to claim rewards");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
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
            <h1 className="text-2xl font-bold text-gray-900">Mining</h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Mining Status</h2>

            {message && (
              <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
                {message}
              </div>
            )}

            {status?.hasActiveMining && status.session ? (
              <div className="space-y-4">
                <div className="bg-green-100 p-4 rounded-lg">
                  <h3 className="font-medium text-green-800">Mining Active</h3>
                  <p className="text-green-600">
                    Time remaining:{" "}
                    {timeLeft > 0 ? formatTime(timeLeft) : "Completed!"}
                  </p>
                  <p className="text-green-600">
                    Current earnings: {status.session.totalReward} XNRT
                  </p>
                  <p className="text-green-600">
                    Ad boost: {status.session.adBoostPercent}% ({Math.floor(status.session.adBoostPercent / 10)}/5 ads watched)
                  </p>
                </div>

                <div className="flex space-x-4">
                  {status.session.adBoostPercent < 50 && !status.session.isCompleted && (
                    <button
                      onClick={watchAd}
                      disabled={actionLoading}
                      className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:opacity-50"
                    >
                      {actionLoading
                        ? "Processing..."
                        : `Watch Ad (+10% Boost) - ${Math.floor(status.session.adBoostPercent / 10)}/5`}
                    </button>
                  )}

                  {status.session.canClaim && (
                    <button
                      onClick={claimRewards}
                      disabled={actionLoading}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      {actionLoading ? "Claiming..." : "Claim Rewards"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-gray-100 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800">Ready to Mine</h3>
                  <p className="text-gray-600">
                    Start a 3-hour mining session to earn up to 5 XNRT tokens
                  </p>
                </div>

                <button
                  onClick={startMining}
                  disabled={actionLoading}
                  className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {actionLoading ? "Starting..." : "Start Mining Session"}
                </button>
              </div>
            )}
          </div>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-600" />
                Mining Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <h3 className="font-medium text-gray-800">Session Duration</h3>
                  </div>
                  <p className="text-gray-600 ml-6">3 hours per session</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <h3 className="font-medium text-gray-800">Base Reward</h3>
                  </div>
                  <p className="text-gray-600 ml-6">5 XNRT tokens</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                    <h3 className="font-medium text-gray-800">Ad Boost</h3>
                  </div>
                  <p className="text-gray-600 ml-6">+10% additional reward</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-orange-600" />
                    <h3 className="font-medium text-gray-800">Daily Limit</h3>
                  </div>
                  <p className="text-gray-600 ml-6">1 session per day</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
