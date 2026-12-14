import React from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  ChartData,
  ChartOptions,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

interface TrafficChartProps {
  title: string;
  subtitle?: string;
  badge?: string;
  type: 'bar' | 'line' | 'doughnut';
  data: ChartData<'bar'> | ChartData<'line'> | ChartData<'doughnut'>;
  heightClass?: string;
}

const BASE_GRID_COLOR = 'rgba(148, 163, 184, 0.1)';
const BASE_TICK_COLOR = '#94A3B8';

export const TrafficChart: React.FC<TrafficChartProps> = ({
  title,
  subtitle,
  badge,
  type,
  data,
  heightClass = 'h-64',
}) => {
  const cartesianOptions: ChartOptions<'bar' | 'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: {
          color: '#CBD5E1',
          boxWidth: 10,
          usePointStyle: true,
          font: { family: 'Inter, sans-serif', size: 11 },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(7, 12, 24, 0.95)',
        titleColor: '#F8FAFC',
        bodyColor: '#CBD5E1',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { color: BASE_GRID_COLOR },
        ticks: { color: BASE_TICK_COLOR, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: BASE_GRID_COLOR },
        ticks: { color: BASE_TICK_COLOR, font: { size: 11 } },
      },
    },
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#CBD5E1',
          padding: 14,
          boxWidth: 10,
          usePointStyle: true,
          font: { family: 'Inter, sans-serif', size: 11 },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(7, 12, 24, 0.95)',
        titleColor: '#F8FAFC',
        bodyColor: '#CBD5E1',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
      },
    },
  };

  return (
    <div className="glass-card flex flex-col rounded-2xl p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-white">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {badge && (
          <span className="shrink-0 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
            {badge}
          </span>
        )}
      </div>

      <div className={`relative w-full ${heightClass}`}>
        {type === 'bar' && (
          <Bar data={data as ChartData<'bar'>} options={cartesianOptions as ChartOptions<'bar'>} />
        )}
        {type === 'line' && (
          <Line data={data as ChartData<'line'>} options={cartesianOptions as ChartOptions<'line'>} />
        )}
        {type === 'doughnut' && (
          <Doughnut data={data as ChartData<'doughnut'>} options={doughnutOptions} />
        )}
      </div>
    </div>
  );
};
