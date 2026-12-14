import React from 'react';
import { AlertOctagon, CheckCircle2, Radio, Siren, ShieldCheck } from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';

export const EmergencyAlert: React.FC = () => {
  const { emergency, roads, grantEmergencyPreemption, clearEmergency } = useTraffic();

  if (!emergency.active) {
    return (
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border-emerald-500/25 p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold text-white">
                Emergency Corridor Standby
              </h3>
              <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                SIMULATED DETECTOR
              </span>
            </div>
            <p className="text-xs text-slate-400">
              No active ambulance, fire engine, or police priority alerts detected across the 4 approaches.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-emerald-300">
          <Radio className="h-4 w-4 animate-pulse" />
          <span>Acoustic + Vision Watch Nominal</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-rose-500/50 bg-gradient-to-r from-rose-950/75 via-slate-900/90 to-rose-950/60 p-5 shadow-[0_0_35px_rgba(244,63,94,0.2)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-400/50 bg-rose-500/20 text-rose-300 animate-pulse">
            <Siren className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                <AlertOctagon className="h-3 w-3" />
                SIMULATED EMERGENCY ALERT
              </span>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] text-amber-200">
                Confidence: {Math.round(emergency.confidence * 100)}%
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {emergency.vehicleCategory} Detected on {roads[emergency.road].shortLabel} Road
            </h3>
            <p className="text-xs text-slate-300">
              Priority Status:{' '}
              <span className="font-mono font-semibold text-rose-300">
                {emergency.priorityStatus}
              </span>{' '}
              • Est. Arrival: <span className="font-mono">{emergency.etaSec}s</span> • Notice:
              Simulated detection until connected to validated YOLO backend.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {emergency.priorityStatus === 'Preemption Requested' && (
            <button
              onClick={grantEmergencyPreemption}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              Grant Priority Corridor (Demo)
            </button>
          )}
          <button
            onClick={clearEmergency}
            className="rounded-xl border border-slate-600 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-400 hover:text-white"
          >
            Clear Alert
          </button>
        </div>
      </div>
    </div>
  );
};
