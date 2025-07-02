import { useEffect, useState } from "react";
import API from "../api";
import { useAuth } from "../contexts/AuthContext";

interface Tier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
}

export default function AdminPanel() {
  const { userInfo: user } = useAuth();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [form, setForm] = useState({
    name: "",
    durationDays: "",
    roiPercent: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      fetchTiers();
    }
  }, [user]);

  const fetchTiers = async () => {
    try {
      const res = await API.get("/staking/tiers");
      setTiers(res.data.tiers);
    } catch (err) {
      console.error("Failed to fetch tiers", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await API.post("/staking/tiers", {
        name: form.name,
        durationDays: Number(form.durationDays),
        roiPercent: Number(form.roiPercent),
      });
      setMessage("Tier created successfully.");
      setForm({ name: "", durationDays: "", roiPercent: "" });
      fetchTiers();
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Error creating tier.");
    }
  };

  if (!user) return <div>Loading...</div>;
  if (user.role !== "admin") return <div>❌ Access Denied</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Admin Panel - Manage Staking Tiers
      </h1>

      {message && <div className="mb-4 text-green-600">{message}</div>}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 border p-4 rounded-md bg-gray-50"
      >
        <input
          type="text"
          placeholder="Tier Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="number"
          placeholder="Duration (days)"
          value={form.durationDays}
          onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="number"
          placeholder="ROI (%)"
          value={form.roiPercent}
          onChange={(e) => setForm({ ...form, roiPercent: e.target.value })}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Create Tier
        </button>
      </form>

      <h2 className="text-xl font-semibold mt-8">Existing Tiers</h2>
      <ul className="mt-4 space-y-2">
        {tiers.map((tier) => (
          <li key={tier.id} className="border p-3 rounded bg-white shadow">
            <strong>{tier.name}</strong> - {tier.durationDays} days @{" "}
            {tier.roiPercent}% ROI
          </li>
        ))}
      </ul>
    </div>
  );
}
