import React from 'react';
import { LucideIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accentColor: 'blue' | 'green' | 'amber' | 'red';
  statusLabel: string;
  trendValue?: string;
  trendPositive?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accentColor,
  statusLabel,
  trendValue,
  trendPositive = true,
}) => {
  const palette = {
    blue: {
      iconBg: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
      glow: 'from-sky-500/15 via-transparent to-transparent',
      dot: 'bg-sky-400',
      statusText: 'text-sky-300',
    },
    green: {
      iconBg: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400',
      glow: 'from-emerald-500/15 via-transparent to-transparent',
      dot: 'bg-emerald-400',
      statusText: 'text-emerald-300',
    },
    amber: {
      iconBg: 'bg-amber-500/15 border-amber-400/30 text-amber-400',
      glow: 'from-amber-500/15 via-transparent to-transparent',
      dot: 'bg-amber-400',
      statusText: 'text-amber-300',
    },
    red: {
      iconBg: 'bg-rose-500/15 border-rose-400/30 text-rose-400',
      glow: 'from-rose-500/15 via-transparent to-transparent',
      dot: 'bg-rose-400',
      statusText: 'text-rose-300',
    },
  }[accentColor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-5"
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${palette.glow}`} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-3xl font-bold tracking-tight text-white">{value}</h3>
            {subtitle && <span className="text-xs font-mono text-slate-400">{subtitle}</span>}
          </div>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${palette.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${palette.dot} animate-pulse`} />
          <span className={`font-medium ${palette.statusText}`}>{statusLabel}</span>
        </div>
        {trendValue && (
          <div
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
              trendPositive
                ? 'bg-emerald-500/10 text-emerald-300'
                : 'bg-amber-500/10 text-amber-300'
            }`}
          >
            {trendPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
