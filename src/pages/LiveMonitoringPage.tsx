import React, { useState } from 'react';
import { Camera, Eye, EyeOff, Radio } from 'lucide-react';
import { CameraFeedCard } from '../components/CameraFeedCard';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER } from '../data/mockTrafficData';

export const LiveMonitoringPage: React.FC = () => {
  const { roads, settings, updateSettings, setActivePage, backendConnected } = useTraffic();
  const [filterOnlineOnly, setFilterOnlineOnly] = useState(false);

  const visibleRoads = (['north', 'south', 'east', 'west'] as const).filter((id) =>
    filterOnlineOnly ? roads[id].cameraOnline : true
  );

  const onlineCount = ROAD_ORDER.filter((id) => roads[id].cameraOnline).length;
  const totalCount = ROAD_ORDER.reduce((s, id) => s + roads[id].totalVehicles, 0);

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Camera className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Live 4-Road Camera Matrix
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
              <Radio className="h-3 w-3 animate-pulse" />
              {backendConnected ? 'LIVE RTSP/FLASK' : 'SIMULATED FEEDS'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {onlineCount}/4 cameras active • {totalCount} total vehicles tracked across all approaches
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => updateSettings({ showBoundingBoxes: !settings.showBoundingBoxes })}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              settings.showBoundingBoxes
                ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300'
            }`}
          >
            {settings.showBoundingBoxes ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            {settings.showBoundingBoxes ? 'Bounding Boxes: ON' : 'Bounding Boxes: OFF'}
          </button>

          <button
            onClick={() => setFilterOnlineOnly((v) => !v)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              filterOnlineOnly
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300'
            }`}
          >
            {filterOnlineOnly ? 'Showing Online Only' : 'Show All Cameras'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visibleRoads.map((roadId) => (
          <CameraFeedCard
            key={roadId}
            road={roads[roadId]}
            onInspect={() => setActivePage('vehicle-detection')}
          />
        ))}
      </div>
    </div>
  );
};
