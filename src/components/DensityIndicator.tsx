import React from 'react';
import { DensityLevel } from '../types/traffic';

interface DensityIndicatorProps {
  level: DensityLevel;
  percent?: number;
  showBar?: boolean;
  size?: 'sm' | 'md';
}

export const DensityIndicator: React.FC<DensityIndicatorProps> = ({
  level,
  percent,
  showBar = false,
  size = 'md',
}) => {
  const styles: Record<DensityLevel, { badge: string; dot: string; bar: string }> = {
    Low: {
      badge: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
      dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]',
      bar: 'bg-emerald-400',
    },
    Medium: {
      badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      dot: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]',
      bar: 'bg-amber-400',
    },
    High: {
      badge: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
      dot: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.9)]',
      bar: 'bg-rose-500',
    },
  };

  const s = styles[level];
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <div className="inline-flex flex-col gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide ${pad} ${s.badge}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
        <span>{level} Density</span>
        {typeof percent === 'number' && (
          <span className="font-mono text-[10px] opacity-80">{percent}%</span>
        )}
      </span>
      {showBar && typeof percent === 'number' && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className={`h-full rounded-full transition-all duration-500 ${s.bar}`}
            style={{ width: `${Math.min(100, Math.max(6, percent))}%` }}
          />
        </div>
      )}
    </div>
  );
};
