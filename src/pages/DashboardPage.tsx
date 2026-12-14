import React from 'react';
import {
  Activity,
  ArrowRight,
  Camera,
  Car,
  Pause,
  Play,
  TrafficCone,
} from 'lucide-react';
import { CameraFeedCard } from '../components/CameraFeedCard';
import { EmergencyAlert } from '../components/EmergencyAlert';
import { IntersectionMap } from '../components/IntersectionMap';
import { StatCard } from '../components/StatCard';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER } from '../data/mockTrafficData';

export const DashboardPage: React.FC = () => {
  const {
    roads,
    signal,
    emergency,
    settings,
    setActivePage,
    startSimulation,
    pauseSimulation,
  } = useTraffic();

  const totalVehicles = ROAD_ORDER.reduce((sum, id) => sum + roads[id].totalVehicles, 0);
  const avgDensityPct = Math.round(
    ROAD_ORDER.reduce((sum, id) => sum + roads[id].densityPercent, 0) / ROAD_ORDER.length
  );
  const overallDensity =
    avgDensityPct >= 68 ? 'High' : avgDensityPct >= 40 ? 'Medium' : 'Low';
  const onlineCameras = ROAD_ORDER.filter((id) => roads[id].cameraOnline).length;
  const activeRoad = roads[signal.activeRoad];

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Intersection Command Overview
          </h2>
          <p className="text-xs text-slate-400">
            Real-time simulated computer vision telemetry & adaptive phase orchestration (Intersection #INT-04)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {signal.simulationRunning ? (
            <button
              onClick={pauseSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <Pause className="h-3.5 w-3.5" />
              Pause Feed
            </button>
          ) : (
            <button
              onClick={startSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <Play className="h-3.5 w-3.5" />
              Resume Feed
            </button>
          )}
          <button
            onClick={() => setActivePage('signal-management')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            Signal Console
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Emergency Banner (if active) */}
      {emergency.active && <EmergencyAlert />}

      {/* Four Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vehicles Detected"
          value={totalVehicles}
          subtitle="across 4 roads"
          icon={Car}
          accentColor="blue"
          statusLabel="AI Tracking Active (Sim)"
          trendValue="+4.8% vs avg"
          trendPositive
        />
        <StatCard
          title="Current Traffic Density"
          value={overallDensity}
          subtitle={`${avgDensityPct}% load`}
          icon={Activity}
          accentColor={
            overallDensity === 'High'
              ? 'red'
              : overallDensity === 'Medium'
              ? 'amber'
              : 'green'
          }
          statusLabel={
            overallDensity === 'High'
              ? 'Congestion Mitigation'
              : overallDensity === 'Medium'
              ? 'Moderate Queueing'
              : 'Smooth Flow'
          }
          trendValue={`${Math.max(...ROAD_ORDER.map((r) => roads[r].waitingTimeSec))}s max wait`}
          trendPositive={overallDensity !== 'High'}
        />
        <StatCard
          title="Active Cameras"
          value={`${onlineCameras} / 4`}
          subtitle="1080p CCTV"
          icon={Camera}
          accentColor={onlineCameras === 4 ? 'green' : 'amber'}
          statusLabel={onlineCameras === 4 ? 'All Feeds Streaming (Sim)' : 'Degraded Camera'}
          trendValue={`${settings.cameras.north.fps} FPS avg`}
          trendPositive={onlineCameras === 4}
        />
        <StatCard
          title="Current Active Signal"
          value={`${activeRoad.shortLabel} ${signal.phaseState === 'ALL_RED' ? 'CLEAR' : signal.phaseState}`}
          subtitle={`${signal.remainingSec}s left`}
          icon={TrafficCone}
          accentColor={
            signal.phaseState === 'GREEN'
              ? 'green'
              : signal.phaseState === 'YELLOW'
              ? 'amber'
              : 'red'
          }
          statusLabel={`Mode: ${signal.mode.toUpperCase()} • Cycle #${signal.cycleCount}`}
          trendValue={`${activeRoad.assignedGreenSec}s alloc`}
          trendPositive
        />
      </div>

      {/* Central Interactive Intersection + Quick Adaptive Summary */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <IntersectionMap interactive />
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Adaptive Demand Ranking
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time priority scoring across approaches
                </p>
              </div>
              <button
                onClick={() => setActivePage('analytics')}
                className="text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                Full Analytics &rarr;
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {[...ROAD_ORDER]
                .sort((a, b) => roads[b].priorityScore - roads[a].priorityScore)
                .map((id) => {
                  const road = roads[id];
                  const isActive = signal.activeRoad === id;
                  return (
                    <div
                      key={id}
                      className={`rounded-xl border p-3 transition ${
                        isActive
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-900/65'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              road.signalColor === 'green'
                                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                                : road.signalColor === 'yellow'
                                ? 'bg-amber-400'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span className="font-semibold text-white">
                            {road.shortLabel} Road
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            ({road.cameraId})
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold text-sky-300">
                          Priority {road.priorityScore}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          <strong className="font-mono text-slate-200">
                            {road.totalVehicles}
                          </strong>{' '}
                          vehicles • ~{road.queueLengthMeters}m queue
                        </span>
                        <span className="font-mono">
                          Wait {road.waitingTimeSec}s • Green {road.assignedGreenSec}s
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            road.density === 'High'
                              ? 'bg-rose-500'
                              : road.density === 'Medium'
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          }`}
                          style={{ width: `${road.densityPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-[11px] text-slate-400">
            <span className="font-mono text-sky-400">DATA NOTICE:</span> Vehicle detections and
            signal timings are simulated locally until connected to the Python Flask + YOLO/OpenCV
            backend.
          </div>
        </div>
      </div>

      {/* Live Four-Road Camera Monitoring Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Live Four-Road Camera Monitoring
            </h3>
            <p className="text-xs text-slate-400">
              Simulated traffic CCTV feeds with AI bounding-box detection overlays
            </p>
          </div>
          <button
            onClick={() => setActivePage('live-monitoring')}
            className="text-xs font-medium text-sky-400 hover:text-sky-300"
          >
            Open Full Camera Matrix &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {(['north', 'south', 'east', 'west'] as const).map((roadId) => (
            <CameraFeedCard
              key={roadId}
              road={roads[roadId]}
              onInspect={() => setActivePage('vehicle-detection')}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
