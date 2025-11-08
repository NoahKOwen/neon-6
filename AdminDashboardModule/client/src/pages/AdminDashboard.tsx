import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminNavigation from "../components/AdminNavigation";

interface AdminSummary {
  totalUsers: number;
  totalDeposits: number;
  totalStakes: number;
  totalWithdrawals: number;
  pendingKyc: number;
  pendingTasks: number;
  pendingLoans: number;
}

interface LeaderboardData {
  investors: Array<{ email: string; totalInvested: number }>;
  referrers: Array<{ email: string; totalReferrals: number }>;
  miners: Array<{ email: string; totalMined: number }>;
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      navigate("/");
      return;
    }

    const user = JSON.parse(userData);
    if (user.role !== "admin") {
      navigate("/dashboard");
      return;
    }

    fetchAdminData();
  }, [navigate]);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem("token");
      const [summaryRes, leaderboardRes] = await Promise.all([
        fetch("/api/admin/summary", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/leaderboard"),
      ]);

      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setSummary(summaryData);
      }

      if (leaderboardRes.ok) {
        const leaderboardData = await leaderboardRes.json();
        setLeaderboard(leaderboardData);
      }
    } catch (error) {
      setMessage("Failed to fetch admin data");
    } finally {
      setLoading(false);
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
    <>
      <AdminNavigation />
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
          {message && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {message}
            </div>
          )}

          {/* Platform Statistics */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Platform Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-100 p-4 rounded">
                <h3 className="font-medium text-blue-800">Total Users</h3>
                <p className="text-2xl font-bold text-blue-900">
                  {summary?.totalUsers || 0}
                </p>
              </div>
              <div className="bg-green-100 p-4 rounded">
                <h3 className="font-medium text-green-800">Total Deposits</h3>
                <p className="text-2xl font-bold text-green-900">
                  {summary?.totalDeposits || 0}
                </p>
              </div>
              <div className="bg-purple-100 p-4 rounded">
                <h3 className="font-medium text-purple-800">Active Stakes</h3>
                <p className="text-2xl font-bold text-purple-900">
                  {summary?.totalStakes || 0}
                </p>
              </div>
              <div className="bg-yellow-100 p-4 rounded">
                <h3 className="font-medium text-yellow-800">Withdrawals</h3>
                <p className="text-2xl font-bold text-yellow-900">
                  {summary?.totalWithdrawals || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Pending Actions */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Pending Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-red-100 p-4 rounded">
                <h3 className="font-medium text-red-800">Pending KYC</h3>
                <p className="text-2xl font-bold text-red-900">
                  {summary?.pendingKyc || 0}
                </p>
              </div>
              <div className="bg-orange-100 p-4 rounded">
                <h3 className="font-medium text-orange-800">Pending Tasks</h3>
                <p className="text-2xl font-bold text-orange-900">
                  {summary?.pendingTasks || 0}
                </p>
              </div>
              <div className="bg-indigo-100 p-4 rounded">
                <h3 className="font-medium text-indigo-800">Pending Loans</h3>
                <p className="text-2xl font-bold text-indigo-900">
                  {summary?.pendingLoans || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Leaderboards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Top Investors</h2>
              <div className="space-y-2">
                {leaderboard?.investors?.slice(0, 5).map((investor, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <span className="text-sm text-gray-600">
                      {investor.email}
                    </span>
                    <span className="font-medium">
                      ${investor.totalInvested}
                    </span>
                  </div>
                )) || <p className="text-gray-500">No data available</p>}
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Top Referrers</h2>
              <div className="space-y-2">
                {leaderboard?.referrers?.slice(0, 5).map((referrer, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <span className="text-sm text-gray-600">
                      {referrer.email}
                    </span>
                    <span className="font-medium">
                      {referrer.totalReferrals}
                    </span>
                  </div>
                )) || <p className="text-gray-500">No data available</p>}
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Top Miners</h2>
              <div className="space-y-2">
                {leaderboard?.miners?.slice(0, 5).map((miner, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <span className="text-sm text-gray-600">{miner.email}</span>
                    <span className="font-medium">{miner.totalMined} XNRT</span>
                  </div>
                )) || <p className="text-gray-500">No data available</p>}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white shadow rounded-lg p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700">
                Manage Users
              </button>
              <button className="bg-green-600 text-white p-3 rounded hover:bg-green-700">
                Review KYC
              </button>
              <button className="bg-purple-600 text-white p-3 rounded hover:bg-purple-700">
                Approve Tasks
              </button>
              <button className="bg-orange-600 text-white p-3 rounded hover:bg-orange-700">
                Process Loans
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
