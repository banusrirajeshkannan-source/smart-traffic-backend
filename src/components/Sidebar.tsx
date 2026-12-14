import React from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Camera,
  Cpu,
  FileSpreadsheet,
  LayoutDashboard,
  ScanSearch,
  Settings,
  TrafficCone,
  X,
} from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';
import { NavPage } from '../types/traffic';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'live-monitoring', label: 'Live Monitoring', icon: Camera },
  { id: 'vehicle-detection', label: 'Vehicle Detection', icon: ScanSearch },
  { id: 'analytics', label: 'Traffic Analytics', icon: BarChart3 },
  { id: 'signal-management', label: 'Signal Management', icon: TrafficCone },
  { id: 'emergency', label: 'Emergency Monitoring', icon: AlertTriangle },
  { id: 'reports', label: 'Historical Reports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activePage, setActivePage, emergency, signal, backendConnected } = useTraffic();

  const handleSelect = (page: NavPage) => {
    setActivePage(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800/80 bg-[#070C18]/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-emerald-500/20 border border-sky-400/35 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
              <Cpu className="h-5 w-5 text-sky-400" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070C18]" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wide text-white">
                SMART TRAFFIC <span className="text-sky-400">AI</span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                CityOps v2.4
              </div>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Command Modules
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const showEmergencyDot = item.id === 'emergency' && emergency.active;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-400/30 shadow-[0_0_16px_rgba(56,189,248,0.12)]'
                    : 'text-slate-400 border border-transparent hover:bg-slate-800/55 hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {showEmergencyDot && (
                  <span className="flex h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.95)] animate-ping" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Engine Status Card */}
        <div className="border-t border-slate-800/80 p-3.5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <Activity className="h-3.5 w-3.5 text-sky-400" />
                Telemetry Mode
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold ${
                  backendConnected
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                }`}
              >
                {backendConnected ? 'LIVE API' : 'SIMULATED'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Signal Engine</span>
              <span
                className={`font-mono ${
                  signal.simulationRunning ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {signal.simulationRunning ? 'RUNNING' : 'PAUSED'}
              </span>
            </div>
            <div className="text-[10px] leading-relaxed text-slate-500">
              Intersection #INT-04 • Non-conflicting interlock verified
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
