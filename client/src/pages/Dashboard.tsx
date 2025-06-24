import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type WalletData = {
  balance: number;
  userId: number;
};

type CheckinStatus = {
  checkedIn: boolean;
  message: string;
};

const Dashboard = () => {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [checkin, setCheckin] = useState<CheckinStatus | null>(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return navigate("/");

    const fetchWallet = async () => {
      const res = await fetch("/api/wallet", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setWallet(data);
    };

    const fetchCheckinStatus = async () => {
      const res = await fetch("/api/checkin/status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCheckin(data);
    };

    fetchWallet();
    fetchCheckinStatus();
  }, [token, navigate]);

  const handleCheckin = async () => {
    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    setCheckin({ checkedIn: true, message: data.message });
    // Refetch wallet after earning 1 XNRT
    const updatedWallet = await fetch("/api/wallet", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setWallet(await updatedWallet.json());
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">🚀 Welcome to XNRT Dashboard</h1>

      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold">💰 Wallet Balance</h2>
        <p className="text-2xl text-green-600">
          {wallet ? `${wallet.balance} XNRT` : "Loading..."}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold">📅 Daily Check-In</h2>
        {checkin?.checkedIn ? (
          <p className="text-green-600">{checkin.message}</p>
        ) : (
          <button
            onClick={handleCheckin}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            ✅ Check In Now (Earn 1 XNRT)
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md p-4">
        <h2 className="text-xl font-semibold">📊 Quick Links</h2>
        <ul className="list-disc pl-5 mt-2">
          <li>
            <a href="/wallet" className="text-blue-600 underline">
              Wallet
            </a>
          </li>
          <li>
            <a href="/stake" className="text-blue-600 underline">
              Staking Plans
            </a>
          </li>
          <li>
            <a href="/mining" className="text-blue-600 underline">
              Mining
            </a>
          </li>
          <li>
            <a href="/tasks" className="text-blue-600 underline">
              Tasks
            </a>
          </li>
          <li>
            <a href="/loan" className="text-blue-600 underline">
              Loan Request
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
