import React, { useMemo, useState } from 'react';
import { BarChart3, Filter, Info } from 'lucide-react';
import { TrafficChart } from '../components/TrafficChart';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER, SAMPLE_HOURLY_ANALYTICS } from '../data/mockTrafficData';
import { RoadId } from '../types/traffic';

type DateRangeFilter = 'today' | '7d' | '30d';

export const TrafficAnalyticsPage: React.FC = () => {
  const { roads, backendConnected } = useTraffic();
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('today');
  const [roadFilter, setRoadFilter] = useState<RoadId | 'all'>('all');

  const multiplier = dateFilter === 'today' ? 1 : dateFilter === '7d' ? 7 : 30;
  const activeRoadsList = roadFilter === 'all' ? ROAD_ORDER : [roadFilter];

  // 1. Vehicle Count by Road (Live linked + date multiplier for demo scale)
  const countByRoadData = useMemo(
    () => ({
      labels: activeRoadsList.map((id) => `${roads[id].shortLabel} Road`),
      datasets: [
        {
          label: dateFilter === 'today' ? 'Live Detected Vehicles' : `Estimated Volume (${dateFilter})`,
          data: activeRoadsList.map((id) =>
            dateFilter === 'today'
              ? roads[id].totalVehicles
              : roads[id].totalVehicles * multiplier * 14
          ),
          backgroundColor: ['rgba(56, 189, 248, 0.75)', 'rgba(16, 185, 129, 0.75)', 'rgba(251, 191, 36, 0.75)', 'rgba(129, 140, 248, 0.75)'],
          borderColor: ['#38BDF8', '#10B981', '#FBBF24', '#818CF8'],
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    }),
    [activeRoadsList, dateFilter, multiplier, roads]
  );

  // 2. Traffic Density Comparison
  const densityComparisonData = useMemo(
    () => ({
      labels: activeRoadsList.map((id) => `${roads[id].shortLabel} Road`),
      datasets: [
        {
          label: 'Current Density (%)',
          data: activeRoadsList.map((id) => roads[id].densityPercent),
          backgroundColor: activeRoadsList.map((id) =>
            roads[id].density === 'High'
              ? 'rgba(244, 63, 94, 0.75)'
              : roads[id].density === 'Medium'
              ? 'rgba(251, 191, 36, 0.75)'
              : 'rgba(16, 185, 129, 0.75)'
          ),
          borderRadius: 8,
        },
      ],
    }),
    [activeRoadsList, roads]
  );

  // 3. Vehicle Classification Pie/Doughnut Chart
  const classificationData = useMemo(() => {
    const totals = activeRoadsList.reduce(
      (acc, id) => {
        const c = roads[id].counts;
        acc.car += c.car;
        acc.motorcycle += c.motorcycle;
        acc.bus += c.bus;
        acc.truck += c.truck;
        acc.bicycle += c.bicycle;
        return acc;
      },
      { car: 0, motorcycle: 0, bus: 0, truck: 0, bicycle: 0 }
    );

    return {
      labels: ['Cars', 'Motorcycles', 'Buses', 'Trucks', 'Bicycles'],
      datasets: [
        {
          data: [totals.car, totals.motorcycle, totals.bus, totals.truck, totals.bicycle],
          backgroundColor: ['#38BDF8', '#22D3EE', '#FBBF24', '#818CF8', '#34D399'],
          borderColor: '#0B1222',
          borderWidth: 2,
        },
      ],
    };
  }, [activeRoadsList, roads]);

  // 4. Hourly Traffic Volume
  const hourlyVolumeData = useMemo(() => {
    const hours = SAMPLE_HOURLY_ANALYTICS.map((p) => p.hour);
    const scale = dateFilter === 'today' ? 1 : dateFilter === '7d' ? 1.05 : 0.98;

    return {
      labels: hours,
      datasets: activeRoadsList.map((r) => {
        const colorMap: Record<RoadId, string> = {
          north: '#38BDF8',
          east: '#FBBF24',
          south: '#34D399',
          west: '#A78BFA',
        };
        return {
          label: `${roads[r].shortLabel} Road`,
          data: SAMPLE_HOURLY_ANALYTICS.map((p) => Math.round(p[r] * scale)),
          borderColor: colorMap[r],
          backgroundColor: `${colorMap[r]}22`,
          tension: 0.35,
          fill: roadFilter !== 'all',
        };
      }),
    };
  }, [activeRoadsList, dateFilter, roadFilter, roads]);

  // 5. Average Waiting Time
  const avgWaitData = useMemo(
    () => ({
      labels: SAMPLE_HOURLY_ANALYTICS.map((p) => p.hour),
      datasets: [
        {
          label: 'Est. Average Waiting Time (sec)',
          data: SAMPLE_HOURLY_ANALYTICS.map((p) =>
            roadFilter === 'all'
              ? p.avgWaitSec
              : Math.max(8, Math.round(p.avgWaitSec * (roadFilter === 'east' ? 1.15 : 0.9)))
          ),
          borderColor: '#FBBF24',
          backgroundColor: 'rgba(251, 191, 36, 0.16)',
          tension: 0.35,
          fill: true,
        },
      ],
    }),
    [roadFilter]
  );

  // 6. Traffic Congestion Trends
  const congestionTrendData = useMemo(
    () => ({
      labels: SAMPLE_HOURLY_ANALYTICS.map((p) => p.hour),
      datasets: [
        {
          label: 'Congestion Index (0-100)',
          data: SAMPLE_HOURLY_ANALYTICS.map((p) => p.congestionIndex),
          borderColor: '#F43F5E',
          backgroundColor: 'rgba(244, 63, 94, 0.16)',
          tension: 0.35,
          fill: true,
        },
      ],
    }),
    []
  );

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Traffic Analytics & Telemetry Charts
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Interactive Chart.js visualization of intersection flow, density, and queue waiting trends
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/75 p-1">
            <Filter className="ml-2 h-3.5 w-3.5 text-slate-400" />
            {(['today', '7d', '30d'] as DateRangeFilter[]).map((range) => (
              <button
                key={range}
                onClick={() => setDateFilter(range)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono transition ${
                  dateFilter === range
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range === 'today' ? 'Today' : range === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>

          <select
            value={roadFilter}
            onChange={(e) => setRoadFilter(e.target.value as RoadId | 'all')}
            className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 outline-none focus:border-sky-400"
            aria-label="Filter by road"
          >
            <option value="all">All 4 Road Approaches</option>
            <option value="north">North Road Only</option>
            <option value="south">South Road Only</option>
            <option value="east">East Road Only</option>
            <option value="west">West Road Only</option>
          </select>
        </div>
      </div>

      {!backendConnected && (
        <div className="flex items-center gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
          <Info className="h-4 w-4 shrink-0 text-sky-400" />
          <span>
            <strong>Demonstration Dataset:</strong> Live road counts update dynamically from the
            simulation engine; hourly and multi-day series use realistic sample demonstration curves
            rather than live field measurements.
          </span>
        </div>
      )}

      {/* 6 Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TrafficChart
          title="Vehicle Count by Road"
          subtitle="Synchronized with live intersection simulation counts"
          badge="LIVE + DEMO"
          type="bar"
          data={countByRoadData}
        />

        <TrafficChart
          title="Traffic Density Comparison"
          subtitle="Current approach saturation percentage"
          badge="REAL-TIME"
          type="bar"
          data={densityComparisonData}
        />

        <TrafficChart
          title="Vehicle Classification Distribution"
          subtitle="Proportion of cars, motorcycles, buses, trucks, and bicycles"
          badge="5 CLASSES"
          type="doughnut"
          data={classificationData}
        />

        <TrafficChart
          title="Hourly Traffic Volume"
          subtitle="Sample 24-hour urban arterial demand curve (demo data)"
          badge="SAMPLE DATA"
          type="line"
          data={hourlyVolumeData}
        />

        <TrafficChart
          title="Average Waiting Time"
          subtitle="Estimated signal delay in seconds across peak & off-peak hours"
          badge="SAMPLE DATA"
          type="line"
          data={avgWaitData}
        />

        <TrafficChart
          title="Traffic Congestion Trends"
          subtitle="Composite congestion index across day intervals"
          badge="SAMPLE DATA"
          type="line"
          data={congestionTrendData}
        />
      </div>
    </div>
  );
};
