import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface WalletData {
  balance: number;
}

interface Deposit {
  id: number;
  walletAddress: string;
  txHash: string;
  amountUSDT: number;
  xnrtCredited: number;
  status: string;
  createdAt: string;
}

export default function Wallet() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [txHash, setTxHash] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchWalletData();
    fetchDeposits();
  }, [navigate]);

  const fetchWalletData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/wallet", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setWallet(data);
      }
    } catch (error) {
      setMessage("Failed to fetch wallet data");
    } finally {
      setLoading(false);
    }
  };

  const fetchDeposits = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/deposits", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setDeposits(data);
      }
    } catch (error) {
      console.error("Failed to fetch deposits");
    }
  };

  const makeDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || !walletAddress || !txHash) return;

    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/deposit/deposit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          walletAddress,
          txHash,
          amountUSDT: parseFloat(depositAmount),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Deposit submitted successfully! Awaiting admin approval.");
        setDepositAmount("");
        setWalletAddress("");
        setTxHash("");
        fetchDeposits();
      } else {
        setMessage(data.message || "Deposit failed");
      }
    } catch (error) {
      setMessage("Network error occurred");
    } finally {
      setActionLoading(false);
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
            <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
            <Link to="/dashboard" className="text-blue-600 hover:text-blue-500">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {message && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              {message}
            </div>
          )}

          {/* Wallet Balance */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Wallet Balance</h2>
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
              <h3 className="text-2xl font-bold mb-2">XNRT Balance</h3>
              <p className="text-4xl font-bold">{wallet?.balance || 0}</p>
              <p className="text-sm opacity-90 mt-2">XNRT Tokens</p>
            </div>
          </div>

          {/* Make Deposit */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Make Deposit</h2>
            <p className="text-gray-600 mb-4">
              Convert USDT to XNRT tokens. Exchange rate: 1 USDT = 100 XNRT
            </p>

            <form onSubmit={makeDeposit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Wallet Address
                </label>
                <input
                  type="text"
                  required
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your wallet address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Transaction Hash
                </label>
                <input
                  type="text"
                  required
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter transaction hash"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  USDT Amount
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter USDT amount"
                />
                {depositAmount && (
                  <p className="text-sm text-gray-600 mt-1">
                    You will receive:{" "}
                    {(parseFloat(depositAmount) * 100).toFixed(0)} XNRT (pending approval)
                  </p>
                )}
              </div>v>

              <button
                type="submit"
                disabled={actionLoading || !depositAmount}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {actionLoading ? "Processing..." : "Make Deposit"}
              </button>
            </form>
          </div>

          {/* Deposit History */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Deposit History</h2>
            {deposits.length === 0 ? (
              <p className="text-gray-600">No deposits found.</p>
            ) : (
              <div className="space-y-3">
                {deposits.map((deposit) => (
                  <div
                    key={deposit.id}
                    className="flex justify-between items-center p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {deposit.amountUSDT} USDT
                        {deposit.status === "approved" && ` → ${deposit.xnrtCredited} XNRT`}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(deposit.createdAt).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-400">
                        Hash: {deposit.txHash.slice(0, 10)}...
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium px-2 py-1 rounded ${
                        deposit.status === "approved" 
                          ? "bg-green-100 text-green-800" 
                          : deposit.status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {deposit.status.toUpperCase()}
                      </div>
                      {deposit.status === "approved" && (
                        <div className="text-green-600 font-medium mt-1">
                          +{deposit.xnrtCredited} XNRT
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
