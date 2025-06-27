
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Clock, DollarSign, Target, TrendingUp, Zap, Play, Gift } from "lucide-react";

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
      const res = await fetch(`${window.location.origin}/api/mining/status`, {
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
      const res = await fetch(`${window.location.origin}/api/mining/start`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Mining session started! 🚀");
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

  const watchAdBoost = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${window.location.origin}/api/mining/ad`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Ad watched! +10% mining boost applied 🎯");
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
      const res = await fetch(`${window.location.origin}/api/mining/claim`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(`🎉 Claimed ${data.reward?.totalReward || 'your'} XNRT rewards!`);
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

  const calculateTotalReward = (baseReward: number, adBoostPercent: number) => {
    return baseReward * (1 + adBoostPercent / 100);
  };

  const getAdBoostCount = (adBoostPercent: number) => {
    return Math.floor(adBoostPercent / 10);
  };

  const getProgressPercentage = () => {
    if (!status?.session) return 0;
    const totalDuration = 3 * 60 * 60; // 3 hours in seconds
    const elapsed = totalDuration - timeLeft;
    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg flex items-center gap-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          Loading mining status...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              ⛏️ Free Mining
            </h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">
          
          {/* Message/Toast Area */}
          {message && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg shadow-sm">
              {message}
            </div>
          )}

          {/* Main Mining Card */}
          <Card className="shadow-lg border-0 bg-white">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
              <CardTitle className="text-xl flex items-center gap-2">
                <Zap className="w-6 h-6" />
                Mining Status
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              
              {/* No Active Session */}
              {!status?.hasActiveMining && (
                <div className="text-center space-y-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Ready to Mine XNRT</h3>
                    <p className="text-gray-600 mb-4">
                      Start a 3-hour mining session to earn 2.5 XNRT base reward + ad boosts
                    </p>
                    <div className="flex justify-center items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        3 hours
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        2.5 XNRT base
                      </span>
                      <span className="flex items-center gap-1">
                        <Gift className="w-4 h-4" />
                        +50% max boost
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={startMining}
                    disabled={actionLoading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 mx-auto text-lg font-semibold shadow-lg"
                  >
                    {actionLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Starting...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        Start Mining Session
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Active Mining Session */}
              {status?.hasActiveMining && status.session && (
                <div className="space-y-6">
                  
                  {/* Session Info */}
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <h3 className="font-semibold text-green-800">Mining Session Active</h3>
                    </div>
                    <p className="text-green-700 text-sm">
                      Started: {new Date(status.session.startTime).toLocaleString()}
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Progress</span>
                      <span>{Math.round(getProgressPercentage())}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${getProgressPercentage()}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Countdown Timer */}
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-800 mb-2">
                      {timeLeft > 0 ? formatTime(timeLeft) : "00:00:00"}
                    </div>
                    <p className="text-gray-600">
                      {timeLeft > 0 ? "Time remaining" : "Session completed!"}
                    </p>
                  </div>

                  {/* Reward Preview */}
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">Reward Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-yellow-700">Base reward:</span>
                        <span className="font-medium">{status.session.baseReward} XNRT</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-yellow-700">Ad boosts ({getAdBoostCount(status.session.adBoostPercent || 0)}/5):</span>
                        <span className="font-medium">+{status.session.adBoostPercent || 0}%</span>
                      </div>
                      <hr className="border-yellow-300" />
                      <div className="flex justify-between font-semibold">
                        <span className="text-yellow-800">Total reward:</span>
                        <span className="text-yellow-800">
                          {calculateTotalReward(status.session.baseReward, status.session.adBoostPercent || 0).toFixed(2)} XNRT
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    
                    {/* Ad Boost Button */}
                    {getAdBoostCount(status.session.adBoostPercent || 0) < 5 && !status.session.isCompleted && (
                      <button
                        onClick={watchAdBoost}
                        disabled={actionLoading}
                        className="flex-1 bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 font-medium"
                      >
                        {actionLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Processing...
                          </>
                        ) : (
                          <>
                            <Gift className="w-4 h-4" />
                            Watch Ad (+10% Boost) - {getAdBoostCount(status.session.adBoostPercent || 0)}/5
                          </>
                        )}
                      </button>
                    )}

                    {/* Claim Button */}
                    {status.session.canClaim && (
                      <button
                        onClick={claimRewards}
                        disabled={actionLoading}
                        className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 font-medium shadow-lg"
                      >
                        {actionLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Claiming...
                          </>
                        ) : (
                          <>
                            <DollarSign className="w-4 h-4" />
                            Claim {calculateTotalReward(status.session.baseReward, status.session.adBoostPercent || 0).toFixed(2)} XNRT
                          </>
                        )}
                      </button>
                    )}

                    {/* Max Boosts Reached */}
                    {getAdBoostCount(status.session.adBoostPercent || 0) >= 5 && !status.session.canClaim && (
                      <div className="flex-1 bg-gray-100 text-gray-600 px-6 py-3 rounded-lg text-center font-medium">
                        Maximum boosts reached (5/5)
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Information Card */}
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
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
                  <p className="text-gray-600 ml-6">2.5 XNRT tokens</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-purple-600" />
                    <h3 className="font-medium text-gray-800">Ad Boost</h3>
                  </div>
                  <p className="text-gray-600 ml-6">+10% per ad (max 5 ads)</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-orange-600" />
                    <h3 className="font-medium text-gray-800">Max Reward</h3>
                  </div>
                  <p className="text-gray-600 ml-6">3.75 XNRT (with all boosts)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
