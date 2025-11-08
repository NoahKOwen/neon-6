import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ActivityData {
  role: string;
  count: number;
  activeCount: number;
  kycApproved: number;
}

interface UserActivityChartProps {
  data: ActivityData[];
  title?: string;
}

export const UserActivityChart: React.FC<UserActivityChartProps> = ({ 
  data, 
  title = 'User Activity by Role' 
}) => {
  const chartData = {
    labels: data.map(item => item.role.toUpperCase()),
    datasets: [
      {
        label: 'Total Users',
        data: data.map(item => item.count),
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
      {
        label: 'Active Users',
        data: data.map(item => item.activeCount),
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
      {
        label: 'KYC Approved',
        data: data.map(item => item.kycApproved),
        backgroundColor: 'rgba(153, 102, 255, 0.8)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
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
          stepSize: 1,
        }
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

export default UserActivityChart;