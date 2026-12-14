import React, { useState } from 'react';
import { Bell, Camera, CheckCircle2, Info, Server, Settings as SettingsIcon, Sliders } from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER } from '../data/mockTrafficData';
import { API_ENDPOINTS } from '../services/trafficApi';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, updateCameraConfig, pushNotification } = useTraffic();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveFlash = () => {
    setSavedNotice(true);
    pushNotification({
      title: 'Frontend Preferences Updated',
      message: 'Signal bounds, camera toggles, and UI thresholds applied to the simulation.',
      severity: 'success',
    });
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-xl font-bold text-white">
              System Configuration & Backend Readiness
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure adaptive signal parameters, camera feeds, thresholds, and future Python Flask API hooks
          </p>
        </div>

        <button
          onClick={handleSaveFlash}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
        >
          <CheckCircle2 className="h-4 w-4" />
          {savedNotice ? 'Applied!' : 'Apply Settings'}
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
        <Info className="h-4 w-4 shrink-0 text-sky-400" />
        <span>
          <strong>Frontend-Only Settings:</strong> Changes immediately update the in-browser
          simulation engine. Persistent hardware configuration requires connecting a Python Flask
          control backend.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Signal Timing Configuration */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Adaptive Signal Timing Configuration
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>Minimum Green Duration</span>
                <span className="font-mono text-sky-300">{settings.minGreenSec}s</span>
              </span>
              <input
                type="range"
                min={6}
                max={25}
                value={settings.minGreenSec}
                onChange={(e) => updateSettings({ minGreenSec: Number(e.target.value) })}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>Maximum Green Duration</span>
                <span className="font-mono text-sky-300">{settings.maxGreenSec}s</span>
              </span>
              <input
                type="range"
                min={25}
                max={75}
                value={settings.maxGreenSec}
                onChange={(e) => updateSettings({ maxGreenSec: Number(e.target.value) })}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>Yellow Clearance Duration</span>
                <span className="font-mono text-amber-300">{settings.yellowSec}s</span>
              </span>
              <input
                type="range"
                min={2}
                max={6}
                value={settings.yellowSec}
                onChange={(e) => updateSettings({ yellowSec: Number(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>All-Red Safety Clearance</span>
                <span className="font-mono text-rose-400">{settings.allRedSec}s</span>
              </span>
              <input
                type="range"
                min={1}
                max={5}
                value={settings.allRedSec}
                onChange={(e) => updateSettings({ allRedSec: Number(e.target.value) })}
                className="w-full accent-rose-500"
              />
            </label>

            <label className="space-y-1.5 text-xs sm:col-span-2">
              <span className="flex justify-between text-slate-300">
                <span>Starvation Guard Max Wait Threshold</span>
                <span className="font-mono text-emerald-300">{settings.maxWaitStarvationSec}s</span>
              </span>
              <input
                type="range"
                min={35}
                max={120}
                step={5}
                value={settings.maxWaitStarvationSec}
                onChange={(e) =>
                  updateSettings({ maxWaitStarvationSec: Number(e.target.value) })
                }
                className="w-full accent-emerald-400"
              />
            </label>
          </div>
        </div>

        {/* Congestion Thresholds & Notification / Theme Preferences */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bell className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Congestion Thresholds & UI Preferences
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>Medium Congestion Threshold</span>
                <span className="font-mono text-amber-300">
                  {settings.mediumDensityThreshold} vehicles
                </span>
              </span>
              <input
                type="range"
                min={6}
                max={18}
                value={settings.mediumDensityThreshold}
                onChange={(e) =>
                  updateSettings({ mediumDensityThreshold: Number(e.target.value) })
                }
                className="w-full accent-amber-400"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="flex justify-between text-slate-300">
                <span>High Congestion Threshold</span>
                <span className="font-mono text-rose-400">
                  {settings.highDensityThreshold} vehicles
                </span>
              </span>
              <input
                type="range"
                min={16}
                max={32}
                value={settings.highDensityThreshold}
                onChange={(e) =>
                  updateSettings({ highDensityThreshold: Number(e.target.value) })
                }
                className="w-full accent-rose-500"
              />
            </label>
          </div>

          <div className="space-y-2.5 pt-1 text-xs">
            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5">
              <span className="text-slate-200">Enable System & Congestion Notifications</span>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
                className="h-4 w-4 accent-sky-400"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5">
              <span className="text-slate-200">Show AI Bounding Boxes on Camera Feeds</span>
              <input
                type="checkbox"
                checked={settings.showBoundingBoxes}
                onChange={(e) => updateSettings({ showBoundingBoxes: e.target.checked })}
                className="h-4 w-4 accent-sky-400"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5">
              <span className="text-slate-200">Compact Report Tables</span>
              <input
                type="checkbox"
                checked={settings.compactTables}
                onChange={(e) => updateSettings({ compactTables: e.target.checked })}
                className="h-4 w-4 accent-sky-400"
              />
            </label>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5">
              <span className="text-slate-200">Dashboard Contrast Theme</span>
              <select
                value={settings.themeContrast}
                onChange={(e) =>
                  updateSettings({ themeContrast: e.target.value as 'standard' | 'high-contrast' })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
              >
                <option value="standard">Navy Glass (Default)</option>
                <option value="high-contrast">High-Contrast Ops</option>
              </select>
            </div>
          </div>
        </div>

        {/* Camera Configuration */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Camera className="h-4 w-4 text-sky-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Camera Stream Configuration
            </h3>
          </div>

          <div className="space-y-3">
            {ROAD_ORDER.map((roadId) => {
              const cam = settings.cameras[roadId];
              return (
                <div
                  key={roadId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/65 p-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{cam.name}</div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {cam.id} • {cam.resolution}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={cam.fps}
                      onChange={(e) =>
                        updateCameraConfig(roadId, { fps: Number(e.target.value) })
                      }
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-200"
                      aria-label={`${cam.name} FPS`}
                    >
                      <option value={15}>15 FPS</option>
                      <option value={24}>24 FPS</option>
                      <option value={30}>30 FPS</option>
                    </select>
                    <button
                      onClick={() => updateCameraConfig(roadId, { enabled: !cam.enabled })}
                      className={`rounded-lg border px-3 py-1 font-mono text-[11px] font-semibold transition ${
                        cam.enabled
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {cam.enabled ? 'ONLINE' : 'OFFLINE'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Python Flask & WebSocket API Integration */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Server className="h-4 w-4 text-sky-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Python Flask + YOLO/OpenCV API Layer
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-300">Flask REST Base URL</span>
              <input
                type="text"
                value={settings.apiBaseUrl}
                onChange={(e) => updateSettings({ apiBaseUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-slate-300">WebSocket Stream Endpoint</span>
              <input
                type="text"
                value={settings.wsEndpoint}
                onChange={(e) => updateSettings({ wsEndpoint: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-sky-400"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5">
              <div>
                <div className="font-medium text-slate-200">Use Simulated Data Engine</div>
                <div className="text-[11px] text-slate-400">
                  Keep enabled when no Flask server is running locally
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.useSimulatedData}
                onChange={(e) => updateSettings({ useSimulatedData: e.target.checked })}
                className="h-4 w-4 accent-sky-400"
              />
            </label>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-[10px] text-slate-400 space-y-1">
              <div className="text-sky-300 font-semibold mb-1">Configured Future Endpoints:</div>
              <div>GET {API_ENDPOINTS.trafficCounts}</div>
              <div>GET {API_ENDPOINTS.trafficDensity}</div>
              <div>GET {API_ENDPOINTS.camerasStatus}</div>
              <div>GET {API_ENDPOINTS.signalsStatus}</div>
              <div>GET {API_ENDPOINTS.analytics}</div>
              <div>GET {API_ENDPOINTS.emergencyStatus}</div>
              <div>WS  {API_ENDPOINTS.wsTraffic}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
