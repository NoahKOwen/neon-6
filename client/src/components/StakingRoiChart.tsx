import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { useEffect, useState } from "react";
import API from "../api";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

interface Tier {
  name: string;
  roiPercent: number;
}

export default function StakingRoiChart() {
  const [tiers, setTiers] = useState<Tier[]>([]);

  useEffect(() => {
    API.get("/staking/tiers").then((res) => {
      setTiers(res.data.tiers);
    });
  }, []);

  const data = {
    labels: tiers.map((tier) => tier.name),
    datasets: [
      {
        label: "ROI (%)",
        data: tiers.map((tier) => tier.roiPercent),
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  return (
    <div className="mt-8 bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Staking ROI Comparison</h2>
      <Bar data={data} options={options} />
    </div>
  );
}
