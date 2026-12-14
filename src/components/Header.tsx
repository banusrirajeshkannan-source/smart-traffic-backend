import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Clock,
  Menu,
  Radio,
  ShieldCheck,
  UserCircle2,
  Wifi,
} from 'lucide-react';
import { useTraffic } from '../context/TrafficContext';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { notifications, markAllNotificationsRead, backendConnected, signal, emergency } =
    useTraffic();
  const [now, setNow] = useState(() => new Date());
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#070C18]/85 px-4 backdrop-blur-xl sm:px-6">
      {/* Left: Mobile Menu & Project Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
              SMART TRAFFIC AI
            </h1>
            <span className="hidden items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3 w-3" />
              INTERLOCK OK
            </span>
            {emergency.active && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-mono font-semibold text-rose-300 animate-pulse">
                SIMULATED EMERGENCY
              </span>
            )}
          </div>
          <p className="hidden text-[11px] text-slate-400 md:block">
            Adaptive 4-Way Intersection Signal Control & Computer Vision Analytics
          </p>
        </div>
      </div>

      {/* Right: Date/Time, System Status, Notifications, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Live Date & Time */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-1.5 text-xs xl:flex">
          <Clock className="h-3.5 w-3.5 text-sky-400" />
          <span className="text-slate-400">{formattedDate}</span>
          <span className="text-slate-600">|</span>
          <span className="font-mono font-medium text-slate-100">{formattedTime}</span>
        </div>

        {/* System Connection Status */}
        <div
          className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
            backendConnected
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
              : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
          }`}
          title={
            backendConnected
              ? 'Connected to Python Flask + YOLO Backend'
              : 'Running Frontend Simulated Engine (Backend Not Connected)'
          }
        >
          {backendConnected ? (
            <Wifi className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Radio className="h-3.5 w-3.5 text-sky-400 animate-pulse" />
          )}
          <span className="hidden font-mono text-[11px] font-medium sm:inline">
            {backendConnected ? 'Backend Connected' : 'Simulated Mode'}
          </span>
          <span
            className={`h-2 w-2 rounded-full ${
              signal.simulationRunning ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/75 text-slate-300 transition hover:border-sky-500/40 hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="glass-card absolute right-0 mt-2 w-80 rounded-2xl p-3 shadow-2xl sm:w-96">
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  System Alerts ({notifications.length})
                </span>
                <button
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark read
                </button>
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      n.read
                        ? 'border-slate-800/70 bg-slate-900/40 text-slate-400'
                        : 'border-sky-500/25 bg-slate-900/85 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-semibold ${
                          n.severity === 'critical'
                            ? 'text-rose-400'
                            : n.severity === 'warning'
                            ? 'text-amber-300'
                            : n.severity === 'success'
                            ? 'text-emerald-300'
                            : 'text-sky-300'
                        }`}
                      >
                        {n.title}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{n.timestamp}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/75 py-1 pl-2 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
            <UserCircle2 className="h-5 w-5" />
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-medium text-slate-200">Traffic Ops</div>
            <div className="text-[10px] text-slate-400">Control Lead</div>
          </div>
        </div>
      </div>
    </header>
  );
};
