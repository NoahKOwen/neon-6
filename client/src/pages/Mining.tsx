
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSoundContext } from "../hooks/useSoundContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Clock, DollarSign, Target, TrendingUp, Zap, Play, Gift, Sparkles, Timer, Coins } from "lucide-react";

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

interface WalletBalance {
  balance: number;
}

export default function Mining() {
  const { playSound } = useSoundContext();
  const [status, setStatus] = useState<MiningStatus | null>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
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
    fetchWalletBalance();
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

  const fetchWalletBalance = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${window.location.origin}/api/wallet-module/wallet`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Wallet balance data:", data);
        // Try multiple possible balance field locations
        const balance = data.data?.xnrtBalance || data.data?.balance || data.balance || 0;
        console.log("Setting wallet balance to:", balance);
        setWalletBalance(balance);
      } else {
        console.error("Failed to fetch wallet balance - status:", res.status);
      }
    } catch (error) {
      console.error("Failed to fetch wallet balance:", error);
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
        playSound('mining');
        fetchMiningStatus();
      } else {
        setMessage(data.error || "Failed to start mining");
        playSound('error');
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
        playSound('reward');
        fetchMiningStatus();
      } else {
        setMessage(data.error || "Failed to watch ad");
        playSound('error');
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
        fetchWalletBalance(); // Refresh wallet balance after claiming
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-lg flex items-center gap-3 text-white">
          <div className="relative">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
            <div className="absolute inset-0 rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          Loading mining status...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500 rounded-full opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <div className="relative bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg blur-lg opacity-75 animate-pulse"></div>
                <div className="relative bg-gradient-to-r from-yellow-400 to-orange-500 p-2 rounded-lg">
                  ⛏️
                </div>
              </div>
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                XNRT Mining Hub
              </span>
            </h1>
            <Link 
              to="/dashboard" 
              className="text-purple-300 hover:text-white transition-all duration-300 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 hover:bg-white/20"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="relative max-w-4xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-8">
          
          {/* Message/Toast Area */}
          {message && (
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur-lg opacity-75"></div>
              <div className="relative bg-black/40 backdrop-blur-sm border border-white/20 text-white rounded-xl p-4 shadow-2xl">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  {message}
                </div>
              </div>
            </div>
          )}

          {/* Wallet Balance Display */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur-lg opacity-50"></div>
            <div className="relative bg-black/40 backdrop-blur-sm border border-green-500/30 rounded-xl p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-lg blur-lg opacity-75"></div>
                    <div className="relative bg-gradient-to-r from-green-400 to-emerald-400 p-2 rounded-lg">
                      <Coins className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Current XNRT Balance</h3>
                    <p className="text-green-300 text-sm">Available for staking and transactions</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-300">
                    {walletBalance.toLocaleString()}
                  </div>
                  <div className="text-green-400 text-sm font-medium">XNRT</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Mining Card */}
          <Card className="relative shadow-2xl border-0 bg-black/40 backdrop-blur-sm border border-white/20 overflow-hidden">
            {/* Animated Border */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 rounded-lg opacity-50 blur-sm animate-pulse"></div>
            
            <CardHeader className="relative bg-gradient-to-r from-purple-600/90 via-blue-600/90 to-purple-600/90 backdrop-blur-sm text-white rounded-t-lg border-b border-white/20">
              <CardTitle className="text-2xl flex items-center gap-3">
                <div className="relative">
                  <Zap className="w-8 h-8 text-yellow-400 animate-pulse" />
                  <div className="absolute inset-0 bg-yellow-400 rounded-full blur-md opacity-50"></div>
                </div>
                Mining Operations Center
              </CardTitle>
            </CardHeader>
            
            <CardContent className="relative p-8 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm">
              
              {/* No Active Session */}
              {!status?.hasActiveMining && (
                <div className="text-center space-y-8">
                  <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl animate-pulse"></div>
                    <div className="relative">
                      <div className="mb-6">
                        <div className="w-24 h-24 mx-auto bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 animate-bounce">
                          <Coins className="w-12 h-12 text-white" />
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3">Ready to Mine XNRT</h3>
                      <p className="text-slate-300 mb-6 text-lg">
                        Start a 3-hour mining session to earn 2.5 XNRT base reward + ad boosts
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex flex-col items-center gap-2 bg-black/40 p-4 rounded-lg border border-white/10">
                          <Clock className="w-6 h-6 text-blue-400" />
                          <span className="text-blue-300 font-medium">3 Hours</span>
                          <span className="text-slate-400">Duration</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 bg-black/40 p-4 rounded-lg border border-white/10">
                          <DollarSign className="w-6 h-6 text-green-400" />
                          <span className="text-green-300 font-medium">2.5 XNRT</span>
                          <span className="text-slate-400">Base Reward</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 bg-black/40 p-4 rounded-lg border border-white/10">
                          <Gift className="w-6 h-6 text-purple-400" />
                          <span className="text-purple-300 font-medium">+50%</span>
                          <span className="text-slate-400">Max Boost</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={startMining}
                    disabled={actionLoading}
                    className="relative group bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-6 rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-3 mx-auto text-xl font-bold shadow-2xl transform hover:scale-105"
                  >
                    {/* Button Glow Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="relative flex items-center gap-3">
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-6 w-6 border-3 border-white border-t-transparent"></div>
                          Starting Mining...
                        </>
                      ) : (
                        <>
                          <Play className="w-6 h-6" />
                          Start Mining Session
                          <Sparkles className="w-6 h-6" />
                        </>
                      )}
                    </div>
                  </button>
                </div>
              )}

              {/* Active Mining Session */}
              {status?.hasActiveMining && status.session && (
                <div className="space-y-8">
                  
                  {/* Session Status */}
                  <div className="relative bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 p-6 rounded-2xl backdrop-blur-sm">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl animate-pulse"></div>
                    <div className="relative flex items-center gap-3 mb-3">
                      <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
                      <h3 className="font-bold text-green-300 text-xl">Mining Session Active</h3>
                      <div className="ml-auto flex items-center gap-2">
                        <Timer className="w-5 h-5 text-green-400" />
                        <span className="text-green-300 font-medium">Live</span>
                      </div>
                    </div>
                    <p className="text-green-200 ml-7">
                      Started: {new Date(status.session.startTime).toLocaleString()}
                    </p>
                  </div>

                  {/* Enhanced Progress Bar */}
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm text-slate-300">
                      <span className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Mining Progress
                      </span>
                      <span className="font-bold text-lg">{Math.round(getProgressPercentage())}%</span>
                    </div>
                    <div className="relative w-full bg-slate-700 rounded-full h-6 border border-white/20 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
                      <div 
                        className="h-6 rounded-full transition-all duration-500 relative overflow-hidden"
                        style={{ 
                          width: `${getProgressPercentage()}%`,
                          background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #06B6D4)'
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Countdown Timer */}
                  <div className="text-center relative">
                    <div className="relative inline-block">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-lg opacity-75 animate-pulse"></div>
                      <div className="relative bg-black/60 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                        <div className="text-5xl font-mono font-bold text-white mb-2 tracking-wider">
                          {timeLeft > 0 ? formatTime(timeLeft) : "00:00:00"}
                        </div>
                        <p className="text-slate-300 text-lg">
                          {timeLeft > 0 ? "Time remaining" : "🎉 Session completed!"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Reward Preview */}
                  <div className="relative bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-6 rounded-2xl backdrop-blur-sm">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-2xl animate-pulse"></div>
                    <div className="relative">
                      <h4 className="font-bold text-yellow-300 mb-4 text-xl flex items-center gap-2">
                        <Coins className="w-6 h-6" />
                        Reward Breakdown
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center bg-black/40 p-3 rounded-lg">
                          <span className="text-yellow-200">Base reward:</span>
                          <span className="font-bold text-yellow-300">{status.session.baseReward} XNRT</span>
                        </div>
                        <div className="flex justify-between items-center bg-black/40 p-3 rounded-lg">
                          <span className="text-yellow-200">Ad boosts ({getAdBoostCount(status.session.adBoostPercent || 0)}/5):</span>
                          <span className="font-bold text-yellow-300">+{status.session.adBoostPercent || 0}%</span>
                        </div>
                        <div className="border-t border-yellow-500/30 pt-3">
                          <div className="flex justify-between items-center bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-4 rounded-lg border border-yellow-500/30">
                            <span className="font-bold text-yellow-200 text-lg">Total reward:</span>
                            <span className="font-bold text-yellow-300 text-xl">
                              {calculateTotalReward(status.session.baseReward, status.session.adBoostPercent || 0).toFixed(2)} XNRT
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    
                    {/* Ad Boost Button */}
                    {getAdBoostCount(status.session.adBoostPercent || 0) < 5 && !status.session.isCompleted && (
                      <button
                        onClick={watchAdBoost}
                        disabled={actionLoading}
                        className="relative group flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-4 rounded-xl hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3 font-medium text-lg transform hover:scale-105"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative flex items-center gap-3">
                          {actionLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                              Processing...
                            </>
                          ) : (
                            <>
                              <Gift className="w-5 h-5" />
                              Watch Ad (+10% Boost) - {getAdBoostCount(status.session.adBoostPercent || 0)}/5
                            </>
                          )}
                        </div>
                      </button>
                    )}

                    {/* Claim Button */}
                    {status.session.canClaim && (
                      <button
                        onClick={claimRewards}
                        disabled={actionLoading}
                        className="relative group flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3 font-medium text-lg shadow-2xl transform hover:scale-105"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative flex items-center gap-3">
                          {actionLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                              Claiming...
                            </>
                          ) : (
                            <>
                              <DollarSign className="w-5 h-5" />
                              Claim {calculateTotalReward(status.session.baseReward, status.session.adBoostPercent || 0).toFixed(2)} XNRT
                              <Sparkles className="w-5 h-5" />
                            </>
                          )}
                        </div>
                      </button>
                    )}

                    {/* Max Boosts Reached */}
                    {getAdBoostCount(status.session.adBoostPercent || 0) >= 5 && !status.session.canClaim && (
                      <div className="flex-1 bg-slate-700/50 text-slate-300 px-6 py-4 rounded-xl text-center font-medium border border-white/20 backdrop-blur-sm">
                        ✨ Maximum boosts reached (5/5)
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Enhanced Information Card */}
          <Card className="relative shadow-2xl border-0 bg-black/40 backdrop-blur-sm border border-white/20">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg opacity-50 blur-sm"></div>
            <CardHeader className="relative">
              <CardTitle className="flex items-center gap-3 text-white text-xl">
                <TrendingUp className="w-6 h-6 text-blue-400" />
                Mining Information
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 bg-black/40 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-400" />
                    <h3 className="font-medium text-white">Session Duration</h3>
                  </div>
                  <p className="text-slate-300 ml-8 text-lg">3 hours per session</p>
                </div>
                <div className="space-y-3 bg-black/40 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-green-400" />
                    <h3 className="font-medium text-white">Base Reward</h3>
                  </div>
                  <p className="text-slate-300 ml-8 text-lg">2.5 XNRT tokens</p>
                </div>
                <div className="space-y-3 bg-black/40 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-purple-400" />
                    <h3 className="font-medium text-white">Ad Boost</h3>
                  </div>
                  <p className="text-slate-300 ml-8 text-lg">+10% per ad (max 5 ads)</p>
                </div>
                <div className="space-y-3 bg-black/40 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-orange-400" />
                    <h3 className="font-medium text-white">Max Reward</h3>
                  </div>
                  <p className="text-slate-300 ml-8 text-lg">3.75 XNRT (with all boosts)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
