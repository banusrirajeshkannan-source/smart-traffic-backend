import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Download, FileSpreadsheet, Info, TrendingUp } from 'lucide-react';
import { ReportsTable } from '../components/ReportsTable';
import { TrafficChart } from '../components/TrafficChart';
import { useTraffic } from '../context/TrafficContext';
import { SAMPLE_HISTORICAL_REPORTS } from '../data/mockTrafficData';

type ReportHorizon = 'daily' | 'weekly' | 'monthly';

export const HistoricalReportsPage: React.FC = () => {
  const { settings } = useTraffic();
  const [horizon, setHorizon] = useState<ReportHorizon>('weekly');

  const rows = useMemo(() => {
    if (horizon === 'daily') return SAMPLE_HISTORICAL_REPORTS.slice(0, 1);
    if (horizon === 'weekly') return SAMPLE_HISTORICAL_REPORTS;
    // Monthly summary multiplier demonstration rows
    return SAMPLE_HISTORICAL_REPORTS.map((r, i) => ({
      ...r,
      id: `M-${i + 1}`,
      dayLabel: `Week ${i + 1} Aggregate (Demo)`,
      totalVehicles: r.totalVehicles * 4,
      north: r.north * 4,
      south: r.south * 4,
      east: r.east * 4,
      west: r.west * 4,
    }));
  }, [horizon]);

  const totalSampleVehicles = rows.reduce((s, r) => s + r.totalVehicles, 0);
  const avgWaitOverall = Math.round(
    rows.reduce((s, r) => s + r.avgWaitSec, 0) / rows.length
  );

  const comparisonChartData = useMemo(
    () => ({
      labels: rows.map((r) => r.date),
      datasets: [
        {
          label: 'North',
          data: rows.map((r) => r.north),
          backgroundColor: 'rgba(56, 189, 248, 0.75)',
          borderRadius: 4,
        },
        {
          label: 'East',
          data: rows.map((r) => r.east),
          backgroundColor: 'rgba(251, 191, 36, 0.75)',
          borderRadius: 4,
        },
        {
          label: 'South',
          data: rows.map((r) => r.south),
          backgroundColor: 'rgba(52, 211, 153, 0.75)',
          borderRadius: 4,
        },
        {
          label: 'West',
          data: rows.map((r) => r.west),
          backgroundColor: 'rgba(167, 139, 250, 0.75)',
          borderRadius: 4,
        },
      ],
    }),
    [rows]
  );

  const handleExportCsv = () => {
    const header = [
      'Date',
      'PeriodLabel',
      'TotalVehicles',
      'North',
      'South',
      'East',
      'West',
      'PeakHours',
      'EstAvgWaitSec',
      'CongestionLevel',
      'DataSource',
    ];
    const csvRows = rows.map((r) =>
      [
        r.date,
        `"${r.dayLabel}"`,
        r.totalVehicles,
        r.north,
        r.south,
        r.east,
        r.west,
        `"${r.peakHour}"`,
        r.avgWaitSec,
        r.congestionLevel,
        'SIMULATED_DEMO',
      ].join(',')
    );

    const csvContent = [header.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `smart-traffic-ai-${horizon}-report-demo.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + Horizon Switch + CSV Export */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Historical Traffic Reports & CSV Export
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Daily counts, weekly trends, monthly statistics, peak hours, and road-wise comparisons
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-slate-800 bg-slate-900/75 p-1">
            {(['daily', 'weekly', 'monthly'] as ReportHorizon[]).map((h) => (
              <button
                key={h}
                onClick={() => setHorizon(h)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs capitalize transition ${
                  horizon === h
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {h}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
        <Info className="h-4 w-4 shrink-0 text-sky-400" />
        <span>
          <strong>Demonstration Data:</strong> Historical figures below represent realistic sample
          traffic patterns for platform demonstration and CSV export testing until connected to a
          persistent backend database.
        </span>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calendar className="h-4 w-4 text-sky-400" />
            <span>Period Vehicle Volume</span>
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-white">
            {totalSampleVehicles.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-400 capitalize">{horizon} demo aggregate</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span>Busiest Approach</span>
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-amber-300">East Road</div>
          <div className="mt-1 text-[11px] text-slate-400">~31% of intersection load</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>Peak Congestion Window</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white">18:00 - 19:00</div>
          <div className="mt-1 text-[11px] text-slate-400">Evening commuter peak</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="h-4 w-4 text-sky-400" />
            <span>Est. Avg Waiting Time</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-300">
            {avgWaitOverall}s
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Adaptive optimization active</div>
        </div>
      </div>

      {/* Road-wise Vehicle Comparison Chart */}
      <TrafficChart
        title="Road-Wise Vehicle Volume Comparison"
        subtitle="North, East, South, and West throughput across selected reporting period (Demo)"
        badge={horizon.toUpperCase()}
        type="bar"
        data={comparisonChartData}
        heightClass="h-72"
      />

      {/* Detailed Table */}
      <ReportsTable rows={rows} compact={settings.compactTables} />
    </div>
  );
};
