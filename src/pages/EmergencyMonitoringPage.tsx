import React, { useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  Compass,
  Flame,
  Info,
  Shield,
  Siren,
} from 'lucide-react';
import { EmergencyAlert } from '../components/EmergencyAlert';
import { useTraffic } from '../context/TrafficContext';
import { ROAD_ORDER } from '../data/mockTrafficData';
import { RoadId } from '../types/traffic';

export const EmergencyMonitoringPage: React.FC = () => {
  const { emergency, roads, triggerSimulatedEmergency, backendConnected } = useTraffic();
  const [simRoad, setSimRoad] = useState<RoadId>('east');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Siren className="h-5 w-5 text-rose-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Emergency Vehicle Monitoring & Priority Preemption
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Simulated emergency vehicle vision detection, priority request status, and safe corridor clearance
          </p>
        </div>

        <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-amber-200">
          {backendConnected ? 'LIVE BACKEND DETECTOR' : 'SIMULATED EMERGENCY MODE'}
        </span>
      </div>

      {!backendConnected && (
        <div className="flex items-center gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
          <Info className="h-4 w-4 shrink-0 text-sky-400" />
          <span>
            <strong>Simulated Detection Notice:</strong> All emergency detections and preemption
            alerts shown on this page are simulated frontend demonstrations until connected to a
            validated YOLO/acoustic detection backend.
          </span>
        </div>
      )}

      {/* Prominent Alert Banner */}
      <EmergencyAlert />

      {/* Emergency Telemetry Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Ambulance Detection
          </div>
          <div className="mt-2 flex items-center gap-2 font-display text-lg font-bold text-white">
            <Ambulance
              className={`h-5 w-5 ${emergency.active ? 'text-rose-400' : 'text-emerald-400'}`}
            />
            <span>{emergency.active ? 'DETECTED (SIM)' : 'CLEAR'}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Vehicle Category
          </div>
          <div className="mt-2 font-display text-lg font-bold text-sky-300">
            {emergency.active ? emergency.vehicleCategory : 'None Active'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Detection Confidence
          </div>
          <div className="mt-2 font-mono text-lg font-bold text-emerald-300">
            {emergency.active ? `${Math.round(emergency.confidence * 100)}%` : '--'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Road Direction
          </div>
          <div className="mt-2 flex items-center gap-1.5 font-display text-lg font-bold text-white">
            <Compass className="h-4 w-4 text-sky-400" />
            <span>{emergency.active ? `${roads[emergency.road].shortLabel} Road` : 'All Nominal'}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Priority Request Status
          </div>
          <div
            className={`mt-2 font-mono text-sm font-bold ${
              emergency.priorityStatus === 'Preemption Requested'
                ? 'text-rose-400'
                : emergency.priorityStatus === 'Corridor Cleared'
                ? 'text-emerald-300'
                : 'text-slate-300'
            }`}
          >
            {emergency.priorityStatus}
          </div>
        </div>
      </div>

      {/* Interactive Emergency Simulator Panel */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Trigger Simulated Emergency Event (Demo)
            </h3>
            <p className="text-xs text-slate-400">
              Select an approach road and inject a simulated emergency detection to test corridor preemption
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ROAD_ORDER.map((r) => (
              <button
                key={r}
                onClick={() => setSimRoad(r)}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs uppercase transition ${
                  simRoad === r
                    ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'
                }`}
              >
                {roads[r].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            onClick={() => triggerSimulatedEmergency(simRoad, 'Ambulance')}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
          >
            <Ambulance className="h-4 w-4" />
            Simulate Ambulance ({roads[simRoad].shortLabel})
          </button>

          <button
            onClick={() => triggerSimulatedEmergency(simRoad, 'Fire Engine')}
            className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Flame className="h-4 w-4" />
            Simulate Fire Engine ({roads[simRoad].shortLabel})
          </button>

          <button
            onClick={() => triggerSimulatedEmergency(simRoad, 'Police Escort')}
            className="flex items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-3 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            <Shield className="h-4 w-4" />
            Simulate Police Escort ({roads[simRoad].shortLabel})
          </button>
        </div>
      </div>

      {/* Emergency Event History Table */}
      <div className="glass-card rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            Emergency Alert & Preemption Log
          </h3>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            SIMULATED RECORDS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 font-mono text-[10px] uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Alert ID</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Road</th>
                <th className="py-2.5 pr-4">Confidence</th>
                <th className="py-2.5 pr-4">Priority Status</th>
                <th className="py-2.5 pr-4">Time</th>
                <th className="py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {emergency.alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-slate-800/40">
                  <td className="py-3 pr-4 font-mono font-semibold text-rose-300">{alert.id}</td>
                  <td className="py-3 pr-4 font-medium text-white">{alert.vehicleCategory}</td>
                  <td className="py-3 pr-4 font-mono uppercase text-slate-300">{alert.road}</td>
                  <td className="py-3 pr-4 font-mono text-emerald-300">
                    {Math.round(alert.confidence * 100)}%
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        alert.priorityStatus === 'Preemption Active'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {alert.priorityStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-400">{alert.timestamp}</td>
                  <td className="py-3 text-slate-300">
                    {alert.notes}{' '}
                    <span className="font-mono text-[10px] text-sky-400">[Simulated]</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
