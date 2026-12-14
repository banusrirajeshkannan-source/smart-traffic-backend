import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ShieldCheck } from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';
import { RoadId } from '../types/traffic';
import { TrafficSignal } from './TrafficSignal';

interface IntersectionMapProps {
  interactive?: boolean;
}

export const IntersectionMap: React.FC<IntersectionMapProps> = ({ interactive = true }) => {
  const { roads, signal, requestManualPhase } = useTraffic();

  const handlePhaseClick = (road: RoadId) => {
    if (!interactive) return;
    requestManualPhase(road);
  };

  const activePhaseLabel =
    signal.phaseState === 'ALL_RED'
      ? 'ALL-RED CLEARANCE'
      : `${roads[signal.activeRoad].shortLabel.toUpperCase()} ${signal.phaseState}`;

  const renderApproachCars = (roadId: RoadId) => {
    const road = roads[roadId];
    const count = Math.min(6, Math.max(1, Math.ceil(road.totalVehicles / 4)));
    const isMoving = road.signalColor === 'green' && signal.simulationRunning;

    const items = Array.from({ length: count });

    if (roadId === 'north') {
      return (
        <div className="flex flex-col items-center gap-2">
          {items.map((_, idx) => (
            <motion.div
              key={idx}
              animate={isMoving ? { y: [0, 26, 0] } : { y: 0 }}
              transition={
                isMoving
                  ? { duration: 1.8, repeat: Infinity, delay: idx * 0.22, ease: 'linear' }
                  : { duration: 0.3 }
              }
              className={`h-5 w-3 rounded-sm border ${
                idx === 0 && road.counts.bus > 0
                  ? 'h-7 bg-amber-400/90 border-amber-200'
                  : 'bg-sky-400/90 border-sky-200'
              } shadow-[0_0_8px_rgba(56,189,248,0.45)]`}
            />
          ))}
        </div>
      );
    }

    if (roadId === 'south') {
      return (
        <div className="flex flex-col-reverse items-center gap-2">
          {items.map((_, idx) => (
            <motion.div
              key={idx}
              animate={isMoving ? { y: [0, -26, 0] } : { y: 0 }}
              transition={
                isMoving
                  ? { duration: 1.8, repeat: Infinity, delay: idx * 0.22, ease: 'linear' }
                  : { duration: 0.3 }
              }
              className={`h-5 w-3 rounded-sm border ${
                idx === 0 && road.counts.truck > 0
                  ? 'h-6 bg-indigo-400/90 border-indigo-200'
                  : 'bg-sky-400/90 border-sky-200'
              } shadow-[0_0_8px_rgba(56,189,248,0.45)]`}
            />
          ))}
        </div>
      );
    }

    if (roadId === 'west') {
      return (
        <div className="flex flex-row-reverse items-center gap-2">
          {items.map((_, idx) => (
            <motion.div
              key={idx}
              animate={isMoving ? { x: [0, 26, 0] } : { x: 0 }}
              transition={
                isMoving
                  ? { duration: 1.8, repeat: Infinity, delay: idx * 0.22, ease: 'linear' }
                  : { duration: 0.3 }
              }
              className="h-3 w-5 rounded-sm border border-sky-200 bg-sky-400/90 shadow-[0_0_8px_rgba(56,189,248,0.45)]"
            />
          ))}
        </div>
      );
    }

    // east
    return (
      <div className="flex flex-row items-center gap-2">
        {items.map((_, idx) => (
          <motion.div
            key={idx}
            animate={isMoving ? { x: [0, -26, 0] } : { x: 0 }}
            transition={
              isMoving
                ? { duration: 1.8, repeat: Infinity, delay: idx * 0.22, ease: 'linear' }
                : { duration: 0.3 }
            }
            className={`h-3 rounded-sm border ${
              idx === 0 && road.counts.truck > 0
                ? 'w-7 bg-indigo-400/90 border-indigo-200'
                : 'w-5 bg-sky-400/90 border-sky-200'
            } shadow-[0_0_8px_rgba(56,189,248,0.45)]`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5">
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Four-Way Adaptive Intersection Visualization
          </h2>
          <p className="text-xs text-slate-400">
            Live phase state, vehicle queue distribution & non-conflicting signal interlock
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-mono text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {signal.conflictInterlockOk ? '0 Conflicting Greens' : 'Interlock Check'}
            </span>
          </div>
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-mono text-slate-300">
            Mode: <span className="font-semibold text-sky-400 uppercase">{signal.mode}</span>
          </div>
        </div>
      </div>

      {/* Intersection Canvas */}
      <div className="relative mx-auto aspect-square max-h-[500px] w-full max-w-[540px] overflow-hidden rounded-2xl border border-slate-800 bg-[#090F1D] p-3">
        {/* Corner Quadrants (Urban Blocks) */}
        <div className="grid h-full w-full grid-cols-3 grid-rows-3">
          {/* Top-Left Block */}
          <div className="flex flex-col justify-between rounded-tl-xl border-b border-r border-slate-700/60 bg-slate-900/45 p-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Zone NW
            </div>
            <div className="self-end">
              <TrafficSignal
                color={roads.north.signalColor}
                label="N"
                countdownSec={
                  signal.activeRoad === 'north' ? signal.remainingSec : undefined
                }
                compact
              />
            </div>
          </div>

          {/* NORTH ROAD */}
          <div className="relative flex flex-col items-center justify-between border-b-4 border-dashed border-slate-500/60 bg-slate-800/70 py-2">
            {/* Center Road Divider */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-amber-400/35" />

            <button
              onClick={() => handlePhaseClick('north')}
              className={`z-10 flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold transition ${
                roads.north.signalColor === 'green'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-400/50'
              }`}
              title="Click to demo-switch phase to North Road"
            >
              <ArrowDown className="h-3 w-3" />
              NORTH ({roads.north.totalVehicles})
            </button>

            <div className="z-10 grid w-full grid-cols-2 px-3">
              <div className="flex justify-center">{renderApproachCars('north')}</div>
              <div className="flex items-end justify-center pb-1 text-[10px] font-mono text-slate-500">
                OUT
              </div>
            </div>
          </div>

          {/* Top-Right Block */}
          <div className="flex flex-col justify-between rounded-tr-xl border-b border-l border-slate-700/60 bg-slate-900/45 p-3">
            <div className="text-right text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Zone NE
            </div>
            <div className="self-start">
              <TrafficSignal
                color={roads.east.signalColor}
                label="E"
                countdownSec={
                  signal.activeRoad === 'east' ? signal.remainingSec : undefined
                }
                orientation="horizontal"
                compact
              />
            </div>
          </div>

          {/* WEST ROAD */}
          <div className="relative flex items-center justify-between border-r-4 border-dashed border-slate-500/60 bg-slate-800/70 px-2">
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-amber-400/35" />

            <button
              onClick={() => handlePhaseClick('west')}
              className={`z-10 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold transition ${
                roads.west.signalColor === 'green'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-400/50'
              }`}
              title="Click to demo-switch phase to West Road"
            >
              <ArrowRight className="h-3 w-3" />
              W ({roads.west.totalVehicles})
            </button>

            <div className="z-10 grid h-full grid-rows-2 py-3">
              <div className="flex items-center justify-center text-[10px] font-mono text-slate-500">
                OUT
              </div>
              <div className="flex items-center">{renderApproachCars('west')}</div>
            </div>
          </div>

          {/* CENTRAL JUNCTION BOX */}
          <div className="relative flex flex-col items-center justify-center bg-slate-800/90 p-2 text-center">
            {/* Active Green Flow Path Highlight */}
            {signal.phaseState === 'GREEN' && (
              <div
                className={`pointer-events-none absolute inset-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10`}
              />
            )}
            {signal.phaseState === 'YELLOW' && (
              <div className="pointer-events-none absolute inset-2 rounded-xl border border-amber-400/35 bg-amber-500/10" />
            )}
            {signal.phaseState === 'ALL_RED' && (
              <div className="pointer-events-none absolute inset-2 rounded-xl border border-rose-500/40 bg-rose-500/15" />
            )}

            <span className="relative text-[9px] font-mono uppercase tracking-widest text-slate-400">
              Active Phase
            </span>
            <span
              className={`relative mt-0.5 font-display text-xs font-bold ${
                signal.phaseState === 'GREEN'
                  ? 'text-emerald-300'
                  : signal.phaseState === 'YELLOW'
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {activePhaseLabel}
            </span>
            <div className="relative mt-1 rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-1 font-mono text-xl font-bold text-white shadow-inner">
              {signal.remainingSec}s
            </div>
            <span className="relative mt-1 text-[9px] font-mono text-slate-400">
              Cycle #{signal.cycleCount}
            </span>
          </div>

          {/* EAST ROAD */}
          <div className="relative flex flex-row-reverse items-center justify-between border-l-4 border-dashed border-slate-500/60 bg-slate-800/70 px-2">
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-amber-400/35" />

            <button
              onClick={() => handlePhaseClick('east')}
              className={`z-10 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold transition ${
                roads.east.signalColor === 'green'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-400/50'
              }`}
              title="Click to demo-switch phase to East Road"
            >
              E ({roads.east.totalVehicles})
              <ArrowLeft className="h-3 w-3" />
            </button>

            <div className="z-10 grid h-full grid-rows-2 py-3">
              <div className="flex items-center">{renderApproachCars('east')}</div>
              <div className="flex items-center justify-center text-[10px] font-mono text-slate-500">
                OUT
              </div>
            </div>
          </div>

          {/* Bottom-Left Block */}
          <div className="flex flex-col justify-between rounded-bl-xl border-r border-t border-slate-700/60 bg-slate-900/45 p-3">
            <div className="self-end">
              <TrafficSignal
                color={roads.west.signalColor}
                label="W"
                countdownSec={
                  signal.activeRoad === 'west' ? signal.remainingSec : undefined
                }
                orientation="horizontal"
                compact
              />
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Zone SW
            </div>
          </div>

          {/* SOUTH ROAD */}
          <div className="relative flex flex-col-reverse items-center justify-between border-t-4 border-dashed border-slate-500/60 bg-slate-800/70 py-2">
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-amber-400/35" />

            <button
              onClick={() => handlePhaseClick('south')}
              className={`z-10 flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold transition ${
                roads.south.signalColor === 'green'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-400/50'
              }`}
              title="Click to demo-switch phase to South Road"
            >
              <ArrowUp className="h-3 w-3" />
              SOUTH ({roads.south.totalVehicles})
            </button>

            <div className="z-10 grid w-full grid-cols-2 px-3">
              <div className="flex items-start justify-center pt-1 text-[10px] font-mono text-slate-500">
                OUT
              </div>
              <div className="flex justify-center">{renderApproachCars('south')}</div>
            </div>
          </div>

          {/* Bottom-Right Block */}
          <div className="flex flex-col justify-between rounded-br-xl border-l border-t border-slate-700/60 bg-slate-900/45 p-3">
            <div className="self-start">
              <TrafficSignal
                color={roads.south.signalColor}
                label="S"
                countdownSec={
                  signal.activeRoad === 'south' ? signal.remainingSec : undefined
                }
                compact
              />
            </div>
            <div className="text-right text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Zone SE
            </div>
          </div>
        </div>
      </div>

      {/* Decision Reason & Quick Phase Switcher */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-slate-300">
          <span className="font-mono text-[11px] uppercase text-sky-400">Controller Log: </span>
          {signal.lastDecisionReason}
        </div>
        {interactive && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-mono uppercase text-slate-500">
              Demo Phase:
            </span>
            {(['north', 'east', 'south', 'west'] as RoadId[]).map((r) => (
              <button
                key={r}
                onClick={() => handlePhaseClick(r)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-medium uppercase transition ${
                  signal.activeRoad === r && signal.phaseState === 'GREEN'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:border-sky-400/40 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
