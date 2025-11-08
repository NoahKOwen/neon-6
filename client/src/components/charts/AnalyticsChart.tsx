import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface AnalyticsData {
  date: string;
  totalUsers: number;
  totalDeposits: number;
  totalStakes: number;
  activeStakes: number;
}

interface AnalyticsChartProps {
  data: AnalyticsData[];
  title?: string;
  metric?: 'users' | 'deposits' | 'stakes';
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ 
  data, 
  title = 'Platform Analytics',
  metric = 'users'
}) => {
  const getMetricData = () => {
    switch (metric) {
      case 'deposits':
        return {
          label: 'Total Deposits (XNRT)',
          data: data.map(item => item.totalDeposits),
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
        };
      case 'stakes':
        return {
          label: 'Total Stakes',
          data: data.map(item => item.totalStakes),
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
        };
      default:
        return {
          label: 'Total Users',
          data: data.map(item => item.totalUsers),
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
        };
    }
  };

  const metricData = getMetricData();

  const chartData = {
    labels: data.map(item => new Date(item.date).toLocaleDateString()),
    datasets: [
      {
        ...metricData,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return value.toLocaleString();
          }
        }
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default AnalyticsChart;