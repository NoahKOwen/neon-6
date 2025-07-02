import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminNavigation from "../components/AdminNavigation";

interface AdminSummary {
  totalUsers: number;
  totalDeposits: number; // USDT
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

    fetchLeaderboardData();
  }, [navigate]);

  const fetchLeaderboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const leaderboardRes = await fetch("/api/leaderboard", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (leaderboardRes.ok) {
        const leaderboardData = await leaderboardRes.json();
        setLeaderboard(leaderboardData);
      }
    } catch (error) {
      setMessage("Failed to fetch leaderboard data");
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
              <Link
                to="/dashboard"
                className="text-blue-600 hover:text-blue-500"
              >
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

            {/* Platform Stats */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">
                Platform Statistics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Users"
                  value={summary?.totalUsers}
                  color="blue"
                />
                <StatCard
                  label="Total Deposits"
                  value={`$${summary?.totalDeposits || 0}`}
                  color="green"
                />
                <StatCard
                  label="Active Stakes"
                  value={summary?.totalStakes}
                  color="purple"
                />
                <StatCard
                  label="Withdrawals"
                  value={summary?.totalWithdrawals}
                  color="yellow"
                />
              </div>
            </div>

            {/* Pending Items */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Pending Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  label="Pending KYC"
                  value={summary?.pendingKyc}
                  color="red"
                />
                <StatCard
                  label="Pending Tasks"
                  value={summary?.pendingTasks}
                  color="orange"
                />
                <StatCard
                  label="Pending Loans"
                  value={summary?.pendingLoans}
                  color="indigo"
                />
              </div>
            </div>

            {/* Leaderboards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <LeaderboardSection
                title="Top Investors"
                data={leaderboard?.investors}
                valueKey="totalInvested"
                suffix="$"
              />
              <LeaderboardSection
                title="Top Referrers"
                data={leaderboard?.referrers}
                valueKey="totalReferrals"
              />
              <LeaderboardSection
                title="Top Miners"
                data={leaderboard?.miners}
                valueKey="totalMined"
                suffix=" XNRT"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg p-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction label="Manage Users" color="blue" />
                <QuickAction label="Review KYC" color="green" />
                <QuickAction label="Approve Tasks" color="purple" />
                <QuickAction label="Process Loans" color="orange" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Components
function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string | undefined;
  color: string;
}) {
  return (
    <div className={`bg-${color}-100 p-4 rounded`}>
      <h3 className={`font-medium text-${color}-800`}>{label}</h3>
      <p className={`text-2xl font-bold text-${color}-900`}>
        {value !== undefined ? value : 0}
      </p>
    </div>
  );
}

function LeaderboardSection({
  title,
  data,
  valueKey,
  suffix = "",
}: {
  title: string;
  data?: Array<any>;
  valueKey: string;
  suffix?: string;
}) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {data && data.length > 0 ? (
        <div className="space-y-2">
          {data.slice(0, 5).map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{item.email}</span>
              <span className="font-medium">
                {item[valueKey]}
                {suffix}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No data available</p>
      )}
    </div>
  );
}

function QuickAction({ label, color }: { label: string; color: string }) {
  return (
    <button
      className={`bg-${color}-600 text-white p-3 rounded hover:bg-${color}-700 transition`}
    >
      {label}
    </button>
  );
}
```

```jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminNavigation from "../components/AdminNavigation";

interface LeaderboardData {
  investors: Array<{ email: string; totalInvested: number }>;
  referrers: Array<{ email: string; totalReferrals: number }>;
  miners: Array<{ email: string; totalMined: number }>;
}

export default function AdminDashboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const [stats, setStats] = useState({
      totalUsers: 0,
      totalDeposits: 0,
      totalStaked: 0,
      activeUsers: 0,
      verifiedUsers: 0,
      recentUsers: 0,
      dailyActiveUsers: 0
  }); // Initialize stats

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

    fetchLeaderboardData();
    fetchAdminStats(); // Fetch admin stats
  }, [navigate]);

  const fetchLeaderboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const leaderboardRes = await fetch("/api/leaderboard", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (leaderboardRes.ok) {
        const leaderboardData = await leaderboardRes.json();
        setLeaderboard(leaderboardData);
      }
    } catch (error) {
      setMessage("Failed to fetch leaderboard data");
    }
  };

  const fetchAdminStats = async () => {
      try {
          const token = localStorage.getItem("token");
          const statsRes = await fetch("/api/admin/stats", {
              headers: { Authorization: `Bearer ${token}` },
          });

          if (statsRes.ok) {
              const statsData = await statsRes.json();
              setStats(statsData); // Update the stats state
          } else {
              setMessage("Failed to fetch admin stats");
          }
      } catch (error) {
          setMessage("Server error while loading admin dashboard.");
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
              <Link
                to="/dashboard"
                className="text-blue-600 hover:text-blue-500"
              >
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

            {/* Platform Stats */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">
                Platform Statistics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Users"
                  value={stats?.totalUsers}
                  color="blue"
                />
                <StatCard
                  label="Total Deposits"
                  value={`$${stats?.totalDeposits || 0}`}
                  color="green"
                />
                <StatCard
                  label="Total Staked"
                  value={stats?.totalStaked}
                  color="purple"
                />
                <StatCard
                  label="Active Users"
                  value={stats?.activeUsers}
                  color="yellow"
                />
              </div>
            </div>

            {/* Pending Items */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">User Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  label="Verified Users"
                  value={stats?.verifiedUsers}
                  color="red"
                />
                <StatCard
                  label="Recent Users"
                  value={stats?.recentUsers}
                  color="orange"
                />
                <StatCard
                  label="Daily Active"
                  value={stats?.dailyActiveUsers}
                  color="indigo"
                />
              </div>
            </div>

            {/* Leaderboards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <LeaderboardSection
                title="Top Investors"
                data={leaderboard?.investors}
                valueKey="totalInvested"
                suffix="$"
              />
              <LeaderboardSection
                title="Top Referrers"
                data={leaderboard?.referrers}
                valueKey="totalReferrals"
              />
              <LeaderboardSection
                title="Top Miners"
                data={leaderboard?.miners}
                valueKey="totalMined"
                suffix=" XNRT"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg p-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction label="Manage Users" color="blue" />
                <QuickAction label="Review KYC" color="green" />
                <QuickAction label="Approve Tasks" color="purple" />
                <QuickAction label="Process Loans" color="orange" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Components
function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string | undefined;
  color: string;
}) {
  return (
    <div className={`bg-${color}-100 p-4 rounded`}>
      <h3 className={`font-medium text-${color}-800`}>{label}</h3>
      <p className={`text-2xl font-bold text-${color}-900`}>
        {value !== undefined ? value : 0}
      </p>
    </div>
  );
}

function LeaderboardSection({
  title,
  data,
  valueKey,
  suffix = "",
}: {
  title: string;
  data?: Array<any>;
  valueKey: string;
  suffix?: string;
}) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {data && data.length > 0 ? (
        <div className="space-y-2">
          {data.slice(0, 5).map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{item.email}</span>
              <span className="font-medium">
                {item[valueKey]}
                {suffix}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No data available</p>
      )}
    </div>
  );
}

function QuickAction({ label, color }: { label: string; color: string }) {
  return (
    <button
      className={`bg-${color}-600 text-white p-3 rounded hover:bg-${color}-700 transition`}
    >
      {label}
    </button>
  );
}