import React from 'react';
import {
  Clock,
  Cpu,
  Hand,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER } from '../data/mockTrafficData';
import { DensityIndicator } from './DensityIndicator';
import { TrafficSignal } from './TrafficSignal';

export const SignalController: React.FC = () => {
  const {
    roads,
    signal,
    settings,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    setSignalMode,
    requestManualPhase,
  } = useTraffic();

  const sortedByPriority = [...ROAD_ORDER].sort(
    (a, b) => roads[b].priorityScore - roads[a].priorityScore
  );

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              Adaptive Signal Control Console
            </h2>
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
              FRONTEND DEMO ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Compares 4-road vehicle demand, enforces [{settings.minGreenSec}s–{settings.maxGreenSec}s] green bounds, prevents starvation at {settings.maxWaitStarvationSec}s, and inserts {settings.yellowSec}s yellow + {settings.allRedSec}s all-red clearance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {signal.simulationRunning ? (
            <button
              onClick={pauseSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <Pause className="h-4 w-4" />
              Pause Simulation
            </button>
          ) : (
            <button
              onClick={startSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <Play className="h-4 w-4" />
              Start Simulation
            </button>
          )}

          <button
            onClick={resetSimulation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Simulation
          </button>

          <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block" />

          <button
            onClick={() => setSignalMode('auto')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              signal.mode === 'auto'
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-4 w-4" />
            Auto Mode
          </button>

          <button
            onClick={() => setSignalMode('manual')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              signal.mode === 'manual'
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hand className="h-4 w-4" />
            Manual Demo Mode
          </button>
        </div>
      </div>

      {/* Safety Notice in Manual Mode */}
      {signal.mode === 'manual' && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong>Manual Demo Mode Active:</strong> Phase switches simulate frontend controller transitions only and do not operate real-world traffic hardware. Transitions automatically enforce Yellow ({settings.yellowSec}s) and All-Red ({settings.allRedSec}s) clearance before activating the target green.
          </span>
        </div>
      )}

      {/* Four Road Approach Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ROAD_ORDER.map((roadId) => {
          const road = roads[roadId];
          const isActive = signal.activeRoad === roadId;
          const starvationRatio = Math.min(
            100,
            Math.round((road.waitingTimeSec / settings.maxWaitStarvationSec) * 100)
          );
          const priorityRank = sortedByPriority.indexOf(roadId) + 1;

          return (
            <div
              key={roadId}
              className={`glass-card flex flex-col justify-between rounded-2xl p-4 transition ${
                isActive && signal.phaseState === 'GREEN'
                  ? 'border-emerald-400/45 shadow-[0_0_25px_rgba(16,185,129,0.12)]'
                  : isActive && signal.phaseState === 'YELLOW'
                  ? 'border-amber-400/45'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-white">
                        {road.shortLabel} Road
                      </h3>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        Rank #{priorityRank}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{road.directionLabel}</p>
                  </div>
                  <TrafficSignal
                    color={road.signalColor}
                    countdownSec={isActive ? signal.remainingSec : undefined}
                    compact
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="text-[10px] uppercase text-slate-400">Vehicles</span>
                    <div className="font-mono text-lg font-bold text-white">
                      {road.totalVehicles}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="text-[10px] uppercase text-slate-400">Queue Est.</span>
                    <div className="font-mono text-lg font-bold text-sky-300">
                      {road.queueLengthMeters}m
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="text-[10px] uppercase text-slate-400">Priority Score</span>
                    <div className="font-mono text-base font-semibold text-emerald-300">
                      {road.priorityScore}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="text-[10px] uppercase text-slate-400">Assigned Green</span>
                    <div className="font-mono text-base font-semibold text-white">
                      {road.assignedGreenSec}s
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <DensityIndicator level={road.density} percent={road.densityPercent} size="sm" />
                  <div className="flex items-center gap-1 font-mono text-xs text-slate-300">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>Wait: {road.waitingTimeSec}s</span>
                  </div>
                </div>

                {/* Starvation Prevention Gauge */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Starvation Guard ({settings.maxWaitStarvationSec}s max)</span>
                    <span
                      className={
                        starvationRatio >= 85 ? 'text-rose-400 font-semibold' : 'text-slate-400'
                      }
                    >
                      {starvationRatio}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        starvationRatio >= 85
                          ? 'bg-rose-500'
                          : starvationRatio >= 55
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                      }`}
                      style={{ width: `${starvationRatio}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Manual Demo Phase Trigger */}
              <button
                onClick={() => requestManualPhase(roadId)}
                disabled={isActive && signal.phaseState === 'GREEN'}
                className={`mt-4 w-full rounded-xl border py-2 text-xs font-mono font-semibold transition ${
                  isActive && signal.phaseState === 'GREEN'
                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 cursor-default'
                    : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400/50 hover:bg-sky-500/15 hover:text-sky-200'
                }`}
              >
                {isActive && signal.phaseState === 'GREEN'
                  ? `ACTIVE GREEN (${signal.remainingSec}s)`
                  : `Grant ${road.shortLabel} Green (Demo)`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Clearance & Decision Telemetry */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
              Phase Safety & Clearance Rules
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              INTERLOCK ACTIVE
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-slate-400">Min Green</div>
              <div className="mt-1 font-mono text-base font-bold text-white">
                {settings.minGreenSec}s
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-slate-400">Max Green</div>
              <div className="mt-1 font-mono text-base font-bold text-white">
                {settings.maxGreenSec}s
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-slate-400">Yellow Clear</div>
              <div className="mt-1 font-mono text-base font-bold text-amber-300">
                {settings.yellowSec}s
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-slate-400">All-Red Clear</div>
              <div className="mt-1 font-mono text-base font-bold text-rose-400">
                {settings.allRedSec}s
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300">
            <Timer className="h-4 w-4 text-sky-400 shrink-0" />
            <span>{signal.lastDecisionReason}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
            Recent Adaptive Phase Decisions
          </h3>
          <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
            {signal.phaseHistory.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300 border border-emerald-500/30">
                    {item.road}
                  </span>
                  <span className="truncate text-slate-300">{item.reason}</span>
                </div>
                <div className="shrink-0 font-mono text-[11px] text-slate-400">
                  {item.allocatedSec}s • {item.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
