import React from 'react';
import { HistoricalReportRow } from '../types/traffic';
import { DensityIndicator } from './DensityIndicator';

interface ReportsTableProps {
  rows: HistoricalReportRow[];
  compact?: boolean;
}

export const ReportsTable: React.FC<ReportsTableProps> = ({ rows, compact = false }) => {
  const cellPad = compact ? 'px-3 py-2' : 'px-4 py-3';

  return (
    <div className="glass-card overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-slate-900/80 font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className={cellPad}>Date</th>
              <th className={cellPad}>Total Vehicles</th>
              <th className={cellPad}>North</th>
              <th className={cellPad}>South</th>
              <th className={cellPad}>East</th>
              <th className={cellPad}>West</th>
              <th className={cellPad}>Peak Hours</th>
              <th className={cellPad}>Avg Wait</th>
              <th className={cellPad}>Congestion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-slate-800/40"
              >
                <td className={`${cellPad} whitespace-nowrap`}>
                  <div className="font-mono font-semibold text-white">{row.date}</div>
                  <div className="text-[10px] text-slate-400">{row.dayLabel}</div>
                </td>
                <td className={`${cellPad} font-mono text-sm font-bold text-sky-300`}>
                  {row.totalVehicles.toLocaleString()}
                </td>
                <td className={`${cellPad} font-mono text-slate-300`}>
                  {row.north.toLocaleString()}
                </td>
                <td className={`${cellPad} font-mono text-slate-300`}>
                  {row.south.toLocaleString()}
                </td>
                <td className={`${cellPad} font-mono text-slate-300`}>
                  {row.east.toLocaleString()}
                </td>
                <td className={`${cellPad} font-mono text-slate-300`}>
                  {row.west.toLocaleString()}
                </td>
                <td className={`${cellPad} font-mono text-slate-300`}>{row.peakHour}</td>
                <td className={`${cellPad} font-mono text-amber-300`}>{row.avgWaitSec}s</td>
                <td className={cellPad}>
                  <DensityIndicator level={row.congestionLevel} size="sm" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
