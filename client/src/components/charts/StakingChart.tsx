import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface StakingData {
  tierName: string;
  totalStaked: number;
  activeStakes: number;
  roiPercent: number;
}

interface StakingChartProps {
  data: StakingData[];
  type?: 'bar' | 'doughnut';
  title?: string;
}

export const StakingChart: React.FC<StakingChartProps> = ({ 
  data, 
  type = 'bar', 
  title = 'Staking Distribution' 
}) => {
  const chartData = {
    labels: data.map(item => item.tierName),
    datasets: [
      {
        label: 'Total Staked (XNRT)',
        data: data.map(item => item.totalStaked),
        backgroundColor: [
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 99, 132, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)',
          'rgba(199, 199, 199, 0.8)',
          'rgba(83, 102, 255, 0.8)',
          'rgba(255, 99, 255, 0.8)',
          'rgba(54, 162, 54, 0.8)',
          'rgba(255, 205, 132, 0.8)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(199, 199, 199, 1)',
          'rgba(83, 102, 255, 1)',
          'rgba(255, 99, 255, 1)',
          'rgba(54, 162, 54, 1)',
          'rgba(255, 205, 132, 1)',
        ],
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
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const dataIndex = context.dataIndex;
            const item = data[dataIndex];
            return [
              `${context.label}: ${context.parsed.y.toLocaleString()} XNRT`,
              `Active Stakes: ${item.activeStakes}`,
              `ROI: ${item.roiPercent}%`
            ];
          }
        }
      }
    },
    scales: type === 'bar' ? {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return value.toLocaleString();
          }
        }
      },
    } : undefined,
  };

  if (type === 'doughnut') {
    return <Doughnut data={chartData} options={options} />;
  }

  return <Bar data={chartData} options={options} />;
};

export default StakingChart;