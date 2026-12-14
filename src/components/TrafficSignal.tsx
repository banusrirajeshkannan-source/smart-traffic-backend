import React from 'react';
import { SignalColor } from '../types/traffic';

interface TrafficSignalProps {
  color: SignalColor;
  label?: string;
  countdownSec?: number;
  orientation?: 'vertical' | 'horizontal';
  compact?: boolean;
}

export const TrafficSignal: React.FC<TrafficSignalProps> = ({
  color,
  label,
  countdownSec,
  orientation = 'vertical',
  compact = false,
}) => {
  const isHorizontal = orientation === 'horizontal';
  const bulbSize = compact ? 'h-3 w-3' : 'h-4 w-4';

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div
        className={`flex ${isHorizontal ? 'flex-row' : 'flex-col'} items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/95 p-1.5 shadow-lg`}
      >
        {/* Red Light */}
        <span
          className={`${bulbSize} rounded-full transition-all duration-200 ${
            color === 'red'
              ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.95)] ring-2 ring-rose-400/50'
              : 'bg-rose-950/70 border border-rose-900/40'
          }`}
          aria-label="Red signal"
        />
        {/* Yellow Light */}
        <span
          className={`${bulbSize} rounded-full transition-all duration-200 ${
            color === 'yellow'
              ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)] ring-2 ring-amber-300/50'
              : 'bg-amber-950/70 border border-amber-900/40'
          }`}
          aria-label="Yellow signal"
        />
        {/* Green Light */}
        <span
          className={`${bulbSize} rounded-full transition-all duration-200 ${
            color === 'green'
              ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.95)] ring-2 ring-emerald-300/50'
              : 'bg-emerald-950/70 border border-emerald-900/40'
          }`}
          aria-label="Green signal"
        />
      </div>

      {(label || typeof countdownSec === 'number') && (
        <div className="flex items-center gap-1.5 rounded-md bg-slate-900/90 px-2 py-0.5 text-[10px] font-mono border border-slate-800">
          {label && <span className="text-slate-300 uppercase">{label}</span>}
          {typeof countdownSec === 'number' && (
            <span
              className={
                color === 'green'
                  ? 'text-emerald-400 font-semibold'
                  : color === 'yellow'
                  ? 'text-amber-300 font-semibold'
                  : 'text-rose-400 font-semibold'
              }
            >
              {countdownSec}s
            </span>
          )}
        </div>
      )}
    </div>
  );
};
