import React from 'react';
import { Camera, Maximize2, VideoOff } from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';
import { RoadApproachData, VehicleCategory } from '../types/traffic';
import { DensityIndicator } from './DensityIndicator';
import { VehicleCounter } from './VehicleCounter';

interface CameraFeedCardProps {
  road: RoadApproachData;
  onInspect?: () => void;
  showBoxes?: boolean;
}

const BOX_COLORS: Record<VehicleCategory, string> = {
  car: 'border-sky-400 bg-sky-400/10 text-sky-200',
  motorcycle: 'border-cyan-300 bg-cyan-400/10 text-cyan-200',
  bus: 'border-amber-400 bg-amber-400/10 text-amber-200',
  truck: 'border-indigo-400 bg-indigo-400/10 text-indigo-200',
  bicycle: 'border-emerald-400 bg-emerald-400/10 text-emerald-200',
};

const LABEL_BG: Record<VehicleCategory, string> = {
  car: 'bg-sky-500 text-slate-950',
  motorcycle: 'bg-cyan-400 text-slate-950',
  bus: 'bg-amber-400 text-slate-950',
  truck: 'bg-indigo-400 text-slate-950',
  bicycle: 'bg-emerald-400 text-slate-950',
};

export const CameraFeedCard: React.FC<CameraFeedCardProps> = ({
  road,
  onInspect,
  showBoxes,
}) => {
  const { settings, backendConnected } = useTraffic();
  const renderBoxes = showBoxes ?? settings.showBoundingBoxes;

  return (
    <div className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-2xl">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-400">
            <Camera className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">{road.cameraName}</h3>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {road.cameraId}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{road.directionLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold ${
              road.cameraOnline
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                road.cameraOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
              }`}
            />
            {road.cameraOnline ? 'ONLINE' : 'OFFLINE'}
          </span>
          {onInspect && (
            <button
              onClick={onInspect}
              className="rounded-lg border border-slate-700/80 bg-slate-900/80 p-1.5 text-slate-300 transition hover:border-sky-400/40 hover:text-sky-300"
              title="Inspect AI Detections"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Camera Viewport with Simulated Footage + YOLO Bounding Boxes */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
        {road.cameraOnline ? (
          <>
            <img
              src={road.cameraImage}
              alt={`${road.cameraName} view`}
              className="h-full w-full object-cover brightness-90 contrast-110"
            />
            {/* Dark CCTV vignette and subtle scanline */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/50" />
            <div className="cctv-scanline pointer-events-none absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-sky-400/10 to-transparent" />

            {/* HUD Overlays */}
            <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5">
              <span className="rounded bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-300 border border-sky-400/30 backdrop-blur-sm">
                {backendConnected ? 'LIVE STREAM' : 'SIMULATED FEED'}
              </span>
              <span className="rounded bg-slate-950/75 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {road.fps} FPS
              </span>
            </div>

            <div className="pointer-events-none absolute right-2.5 top-2.5 rounded bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-emerald-300 border border-emerald-500/25">
              AI DETECT: {road.totalVehicles} OBJ
            </div>

            {/* Bounding Boxes Overlay */}
            {renderBoxes &&
              road.detections.map((det) => (
                <div
                  key={det.trackingId}
                  style={{
                    left: `${det.bbox.x}%`,
                    top: `${det.bbox.y}%`,
                    width: `${det.bbox.w}%`,
                    height: `${det.bbox.h}%`,
                  }}
                  className={`pointer-events-none absolute rounded-sm border transition-all duration-700 ${BOX_COLORS[det.category]}`}
                >
                  <span
                    className={`absolute -top-3.5 left-0 inline-flex items-center gap-1 rounded-t px-1 text-[8px] font-mono font-bold uppercase leading-tight ${LABEL_BG[det.category]}`}
                  >
                    {det.category} {Math.round(det.confidence * 100)}%
                  </span>
                </div>
              ))}

            {/* Bottom Road Signal Strip */}
            <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-mono">
              <span className="rounded bg-slate-950/80 px-2 py-0.5 text-slate-300">
                {road.resolution} • Queue ~{road.queueLengthMeters}m
              </span>
              <span
                className={`rounded px-2 py-0.5 font-semibold uppercase ${
                  road.signalColor === 'green'
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                    : road.signalColor === 'yellow'
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                    : 'bg-rose-500/25 text-rose-300 border border-rose-400/40'
                }`}
              >
                Signal: {road.signalColor}
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-950 text-slate-500">
            <VideoOff className="h-8 w-8 text-rose-400/80" />
            <span className="font-mono text-xs text-rose-300">CAMERA STREAM DISABLED</span>
            <span className="text-[11px] text-slate-500">Re-enable in Settings &gt; Cameras</span>
          </div>
        )}
      </div>

      {/* Telemetry Footer */}
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              Vehicle Count
            </span>
            <div className="font-display text-2xl font-bold text-white">
              {road.totalVehicles}
              <span className="ml-1.5 text-xs font-normal text-slate-400">detected</span>
            </div>
          </div>
          <DensityIndicator level={road.density} percent={road.densityPercent} showBar />
        </div>

        <VehicleCounter counts={road.counts} compact />
      </div>
    </div>
  );
};
