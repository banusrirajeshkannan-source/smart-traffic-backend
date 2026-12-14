import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_DETECTION_LOGS,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_NOTIFICATIONS,
  ROAD_ORDER,
  computeDensity,
  computePriorityAndGreen,
  createInitialRoads,
  generateDetectionsForRoad,
  sumBreakdown,
} from '../data/mockTrafficData';
import { trafficApi } from '../services/trafficApi';
import {
  DetectionLogEntry,
  EmergencyState,
  NavPage,
  NotificationItem,
  RoadApproachData,
  RoadId,
  SignalControllerState,
  SystemSettings,
  VehicleCategory,
} from '../types/traffic';

interface TrafficContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  roads: Record<RoadId, RoadApproachData>;
  signal: SignalControllerState;
  emergency: EmergencyState;
  settings: SystemSettings;
  notifications: NotificationItem[];
  detectionLogs: DetectionLogEntry[];
  backendConnected: boolean;
  backendStatusText: string;
  tickCount: number;
  // Simulation & Signal actions
  startSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  setSignalMode: (mode: 'auto' | 'manual') => void;
  requestManualPhase: (targetRoad: RoadId) => void;
  // Emergency demo actions
  triggerSimulatedEmergency: (
    road: RoadId,
    category: 'Ambulance' | 'Fire Engine' | 'Police Escort'
  ) => void;
  grantEmergencyPreemption: () => void;
  clearEmergency: () => void;
  // Settings & notifications
  updateSettings: (partial: Partial<SystemSettings>) => void;
  updateCameraConfig: (road: RoadId, partial: Partial<SystemSettings['cameras'][RoadId]>) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (n: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
}

const TrafficContext = createContext<TrafficContextValue | null>(null);

function pickNextRoad(
  roads: Record<RoadId, RoadApproachData>,
  currentRoad: RoadId,
  emergency: EmergencyState,
  maxWaitStarvationSec: number
): { nextRoad: RoadId; reason: string; starvationTriggered: boolean } {
  if (emergency.active && emergency.priorityStatus === 'Preemption Requested') {
    return {
      nextRoad: emergency.road,
      reason: `Simulated ${emergency.vehicleCategory} emergency priority on ${roads[emergency.road].shortLabel} Road`,
      starvationTriggered: false,
    };
  }

  const candidates = ROAD_ORDER.filter((r) => r !== currentRoad);

  // Starvation prevention check
  const starved = candidates
    .filter((r) => roads[r].waitingTimeSec >= maxWaitStarvationSec)
    .sort((a, b) => roads[b].waitingTimeSec - roads[a].waitingTimeSec);

  if (starved.length > 0) {
    const chosen = starved[0];
    return {
      nextRoad: chosen,
      reason: `Starvation guard: ${roads[chosen].shortLabel} Road waited ${roads[chosen].waitingTimeSec}s (≥ ${maxWaitStarvationSec}s)`,
      starvationTriggered: true,
    };
  }

  // Otherwise pick highest priority score
  const sorted = [...candidates].sort((a, b) => roads[b].priorityScore - roads[a].priorityScore);
  const chosen = sorted[0];
  return {
    nextRoad: chosen,
    reason: `Highest adaptive demand: ${roads[chosen].shortLabel} Road (${roads[chosen].totalVehicles} vehicles, priority ${roads[chosen].priorityScore})`,
    starvationTriggered: false,
  };
}

export const TrafficProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [roads, setRoads] = useState<Record<RoadId, RoadApproachData>>(() =>
    createInitialRoads(DEFAULT_SETTINGS)
  );
  const [signal, setSignal] = useState<SignalControllerState>(() => ({
    activeRoad: 'north',
    nextRoad: null,
    phaseState: 'GREEN',
    remainingSec: 28,
    totalPhaseSec: 28,
    mode: 'auto',
    simulationRunning: true,
    cycleCount: 1,
    conflictInterlockOk: true,
    starvationGuardTriggered: false,
    lastDecisionReason: 'Initial adaptive cycle: North Road served (20 vehicles detected)',
    phaseHistory: [
      {
        id: 'PH-1',
        road: 'north',
        allocatedSec: 28,
        reason: 'Adaptive demand initialization (20 vehicles)',
        timestamp: new Date().toLocaleTimeString(),
      },
    ],
  }));

  const [emergency, setEmergency] = useState<EmergencyState>({
    active: false,
    simulated: true,
    vehicleCategory: 'Ambulance',
    confidence: 0.96,
    road: 'east',
    etaSec: 0,
    priorityStatus: 'Standby',
    alerts: INITIAL_EMERGENCY_ALERTS,
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [detectionLogs, setDetectionLogs] = useState<DetectionLogEntry[]>(INITIAL_DETECTION_LOGS);
  const [backendConnected, setBackendConnected] = useState(false);
  const [backendStatusText, setBackendStatusText] = useState('Simulated Engine (Flask Ready)');
  const [tickCount, setTickCount] = useState(0);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const emergencyRef = useRef(emergency);
  emergencyRef.current = emergency;
  const roadsRef = useRef(roads);
  roadsRef.current = roads;

  const pushNotification = useCallback(
    (n: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
      if (!settingsRef.current.notificationsEnabled) return;
      setNotifications((prev) => [
        {
          ...n,
          id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toLocaleTimeString(),
          read: false,
        },
        ...prev.slice(0, 14),
      ]);
    },
    []
  );

  // Keep API client in sync with settings
  useEffect(() => {
    trafficApi.updateConfig(settings.apiBaseUrl, settings.wsEndpoint, settings.useSimulatedData);
    if (settings.useSimulatedData) {
      setBackendConnected(false);
      setBackendStatusText('Simulated Engine (Flask Ready)');
      return;
    }
    const disconnect = trafficApi.connectTrafficSocket(
      () => {
        // Real backend stream hook
      },
      (connected, detail) => {
        setBackendConnected(connected);
        setBackendStatusText(detail);
      }
    );
    return disconnect;
  }, [settings.apiBaseUrl, settings.wsEndpoint, settings.useSimulatedData]);

  // Main 1Hz unified simulation loop
  useEffect(() => {
    const timer = setInterval(() => {
      if (!signal.simulationRunning) return;

      const cfg = settingsRef.current;
      const emg = emergencyRef.current;
      const nextTick = tickCount + 1;
      setTickCount(nextTick);

      // Step 1: Advance Signal State Machine safely
      let nextSignalState: SignalControllerState = { ...signal };
      const currentRoads = roadsRef.current;

      if (signal.remainingSec > 1) {
        nextSignalState.remainingSec = signal.remainingSec - 1;
      } else {
        // Phase transition
        if (signal.phaseState === 'GREEN') {
          let chosenNext = signal.nextRoad;
          let decisionReason = signal.lastDecisionReason;
          let starvation = false;

          if (!chosenNext || signal.mode === 'auto') {
            const pick = pickNextRoad(
              currentRoads,
              signal.activeRoad,
              emg,
              cfg.maxWaitStarvationSec
            );
            chosenNext = pick.nextRoad;
            decisionReason = pick.reason;
            starvation = pick.starvationTriggered;
          }

          nextSignalState = {
            ...signal,
            phaseState: 'YELLOW',
            remainingSec: cfg.yellowSec,
            totalPhaseSec: cfg.yellowSec,
            nextRoad: chosenNext,
            starvationGuardTriggered: starvation,
            lastDecisionReason: decisionReason,
          };
        } else if (signal.phaseState === 'YELLOW') {
          nextSignalState = {
            ...signal,
            phaseState: 'ALL_RED',
            remainingSec: cfg.allRedSec,
            totalPhaseSec: cfg.allRedSec,
          };
        } else {
          // ALL_RED -> transition to nextRoad GREEN
          const targetRoad = signal.nextRoad ?? 'east';
          const allocated = currentRoads[targetRoad].assignedGreenSec;
          const reason =
            signal.mode === 'manual'
              ? `Manual Demo Switch -> ${currentRoads[targetRoad].shortLabel} Road (${allocated}s)`
              : signal.lastDecisionReason;

          nextSignalState = {
            ...signal,
            activeRoad: targetRoad,
            nextRoad: null,
            phaseState: 'GREEN',
            remainingSec: allocated,
            totalPhaseSec: allocated,
            cycleCount: signal.cycleCount + 1,
            lastDecisionReason: reason,
            phaseHistory: [
              {
                id: `PH-${Date.now()}`,
                road: targetRoad,
                allocatedSec: allocated,
                reason,
                timestamp: new Date().toLocaleTimeString(),
              },
              ...signal.phaseHistory.slice(0, 7),
            ],
          };

          if (emg.active && emg.road === targetRoad) {
            setEmergency((prev) => ({
              ...prev,
              priorityStatus: 'Corridor Cleared',
              etaSec: Math.max(0, prev.etaSec - 2),
            }));
          }
        }
      }

      // Step 2: Update all 4 roads consistently with the active signal phase
      setRoads((prevRoads) => {
        const updated = {} as Record<RoadId, RoadApproachData>;
        let greenOrYellowCount = 0;

        for (const id of ROAD_ORDER) {
          const r = prevRoads[id];
          const camCfg = cfg.cameras[id];
          const isCurrentActive = nextSignalState.activeRoad === id;

          let signalColor: 'red' | 'yellow' | 'green' = 'red';
          if (isCurrentActive) {
            if (nextSignalState.phaseState === 'GREEN') signalColor = 'green';
            else if (nextSignalState.phaseState === 'YELLOW') signalColor = 'yellow';
            else signalColor = 'red';
          }
          if (signalColor === 'green' || signalColor === 'yellow') {
            greenOrYellowCount++;
          }

          const counts = { ...r.counts };
          let waitingTimeSec = r.waitingTimeSec;

          if (!camCfg.enabled) {
            // Camera offline holds last known counts, no new detections
            updated[id] = {
              ...r,
              label: camCfg.name,
              cameraId: camCfg.id,
              cameraName: camCfg.name,
              cameraOnline: false,
              fps: 0,
              resolution: camCfg.resolution,
              signalColor,
            };
            continue;
          }

          // Simulate vehicle flow every second
          const roll = (nextTick * 17 + id.charCodeAt(0) * 11) % 10;
          if (signalColor === 'green') {
            // Vehicles discharge during green
            waitingTimeSec = 0;
            if (counts.car > 2 && roll < 6) counts.car -= 1;
            else if (counts.motorcycle > 0 && roll === 7) counts.motorcycle -= 1;
            else if (counts.bus > 0 && roll === 8 && nextTick % 3 === 0) counts.bus -= 1;
            else if (counts.truck > 0 && roll === 9 && nextTick % 3 === 0) counts.truck -= 1;

            // Occasional new arrival
            if (nextTick % 5 === 0 && roll < 3) counts.car += 1;
          } else {
            // Red or Yellow: queue builds up and waiting time increments
            waitingTimeSec += 1;
            if (nextTick % 2 === 0) {
              if (roll < 4) counts.car = Math.min(24, counts.car + 1);
              else if (roll === 5) counts.motorcycle = Math.min(10, counts.motorcycle + 1);
              else if (roll === 6 && nextTick % 6 === 0) counts.truck = Math.min(5, counts.truck + 1);
              else if (roll === 7 && nextTick % 8 === 0) counts.bus = Math.min(4, counts.bus + 1);
              else if (roll === 8 && nextTick % 10 === 0) counts.bicycle = Math.min(4, counts.bicycle + 1);
            }
          }

          const total = sumBreakdown(counts);
          const density = computeDensity(
            total,
            cfg.mediumDensityThreshold,
            cfg.highDensityThreshold
          );
          const { priorityScore, assignedGreenSec } = computePriorityAndGreen(
            counts,
            waitingTimeSec,
            cfg
          );

          updated[id] = {
            ...r,
            label: camCfg.name,
            cameraId: camCfg.id,
            cameraName: camCfg.name,
            cameraOnline: true,
            fps: camCfg.fps,
            resolution: camCfg.resolution,
            counts,
            totalVehicles: total,
            density: density.level,
            densityPercent: density.percent,
            queueLengthMeters: Math.round(total * 4.6),
            waitingTimeSec,
            priorityScore,
            assignedGreenSec,
            signalColor,
            detections: generateDetectionsForRoad(id, counts, nextTick),
          };
        }

        nextSignalState.conflictInterlockOk = greenOrYellowCount <= 1;
        return updated;
      });

      setSignal(nextSignalState);

      // Step 3: Append a fresh detection log entry every 2 seconds
      if (nextTick % 2 === 0) {
        const road = ROAD_ORDER[nextTick % ROAD_ORDER.length];
        const cats: VehicleCategory[] = ['car', 'car', 'motorcycle', 'bus', 'truck', 'bicycle'];
        const cat = cats[(nextTick + road.length) % cats.length];
        setDetectionLogs((prev) => [
          {
            id: `LOG-${Date.now()}`,
            trackingId: `TRK-${road[0].toUpperCase()}${200 + (nextTick % 799)}`,
            road,
            category: cat,
            confidence: Number((0.88 + ((nextTick * 3) % 11) / 100).toFixed(2)),
            lane: ((nextTick % 3) + 1) as 1 | 2 | 3,
            timestamp: new Date().toLocaleTimeString(),
            simulated: true,
          },
          ...prev.slice(0, 19),
        ]);
      }

      // Step 4: Emergency countdown if active
      if (emg.active && emg.etaSec > 0) {
        setEmergency((prev) => ({ ...prev, etaSec: Math.max(0, prev.etaSec - 1) }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [signal, tickCount]);

  const startSimulation = useCallback(() => {
    setSignal((prev) => ({ ...prev, simulationRunning: true }));
    pushNotification({
      title: 'Simulation Resumed',
      message: 'Real-time adaptive traffic simulation is running.',
      severity: 'info',
    });
  }, [pushNotification]);

  const pauseSimulation = useCallback(() => {
    setSignal((prev) => ({ ...prev, simulationRunning: false }));
    pushNotification({
      title: 'Simulation Paused',
      message: 'Traffic counters and signal countdown paused by operator.',
      severity: 'warning',
    });
  }, [pushNotification]);

  const resetSimulation = useCallback(() => {
    const initialRoads = createInitialRoads(settingsRef.current);
    setRoads(initialRoads);
    setSignal({
      activeRoad: 'north',
      nextRoad: null,
      phaseState: 'GREEN',
      remainingSec: 28,
      totalPhaseSec: 28,
      mode: 'auto',
      simulationRunning: true,
      cycleCount: 1,
      conflictInterlockOk: true,
      starvationGuardTriggered: false,
      lastDecisionReason: 'Simulation reset: North Road active (20 vehicles)',
      phaseHistory: [
        {
          id: `PH-${Date.now()}`,
          road: 'north',
          allocatedSec: 28,
          reason: 'Reset baseline adaptive cycle',
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    });
    setEmergency((prev) => ({
      ...prev,
      active: false,
      etaSec: 0,
      priorityStatus: 'Standby',
    }));
    setTickCount(0);
    pushNotification({
      title: 'Simulation Reset',
      message: 'All intersection queues, signal phases, and timers restored to baseline.',
      severity: 'info',
    });
  }, [pushNotification]);

  const setSignalMode = useCallback(
    (mode: 'auto' | 'manual') => {
      setSignal((prev) => ({
        ...prev,
        mode,
        lastDecisionReason:
          mode === 'auto'
            ? 'Switched to AI Adaptive Auto Mode'
            : 'Switched to Manual Demo Mode (frontend simulation only)',
      }));
      pushNotification({
        title: mode === 'auto' ? 'AI Auto Mode Active' : 'Manual Demo Mode Active',
        message:
          mode === 'auto'
            ? 'Adaptive signal controller is dynamically allocating green phases.'
            : 'Operator manual phase demo enabled (simulated frontend only).',
        severity: 'info',
      });
    },
    [pushNotification]
  );

  const requestManualPhase = useCallback(
    (targetRoad: RoadId) => {
      setSignal((prev) => {
        if (prev.activeRoad === targetRoad && prev.phaseState === 'GREEN') {
          return prev;
        }
        // Safe non-conflicting transition: never jump straight to another green!
        if (prev.phaseState === 'GREEN') {
          return {
            ...prev,
            mode: 'manual',
            phaseState: 'YELLOW',
            remainingSec: settingsRef.current.yellowSec,
            totalPhaseSec: settingsRef.current.yellowSec,
            nextRoad: targetRoad,
            lastDecisionReason: `Manual Demo: clearing ${prev.activeRoad.toUpperCase()} before serving ${targetRoad.toUpperCase()}`,
          };
        }
        return {
          ...prev,
          mode: 'manual',
          nextRoad: targetRoad,
          lastDecisionReason: `Manual Demo: queued ${targetRoad.toUpperCase()} after clearance`,
        };
      });
    },
    []
  );

  const triggerSimulatedEmergency = useCallback(
    (road: RoadId, category: 'Ambulance' | 'Fire Engine' | 'Police Escort') => {
      const confidence = category === 'Ambulance' ? 0.97 : category === 'Fire Engine' ? 0.94 : 0.92;
      const newAlert = {
        id: `EMG-${Math.floor(905 + Math.random() * 90)}`,
        vehicleCategory: category,
        road,
        confidence,
        priorityStatus: 'Preemption Active' as const,
        timestamp: new Date().toLocaleTimeString(),
        simulated: true,
        notes: `Simulated ${category} detected on ${road.toUpperCase()} approach at ${Math.round(confidence * 100)}% confidence.`,
      };

      setEmergency((prev) => ({
        active: true,
        simulated: true,
        vehicleCategory: category,
        confidence,
        road,
        etaSec: 14,
        priorityStatus: 'Preemption Requested',
        alerts: [newAlert, ...prev.alerts.slice(0, 9)],
      }));

      pushNotification({
        title: `Simulated ${category} Detected`,
        message: `${road.toUpperCase()} Road camera flagged emergency vehicle (${Math.round(confidence * 100)}% conf).`,
        severity: 'critical',
      });
    },
    [pushNotification]
  );

  const grantEmergencyPreemption = useCallback(() => {
    setEmergency((prev) => {
      if (!prev.active) return prev;
      requestManualPhase(prev.road);
      return {
        ...prev,
        priorityStatus: 'Corridor Cleared',
      };
    });
    pushNotification({
      title: 'Simulated Emergency Corridor Initiated',
      message: 'Controller is safely clearing conflicting phases before granting emergency green.',
      severity: 'warning',
    });
  }, [pushNotification, requestManualPhase]);

  const clearEmergency = useCallback(() => {
    setEmergency((prev) => ({
      ...prev,
      active: false,
      etaSec: 0,
      priorityStatus: 'Standby',
      alerts: prev.alerts.map((a, idx) =>
        idx === 0 && a.priorityStatus === 'Preemption Active'
          ? { ...a, priorityStatus: 'Resolved' }
          : a
      ),
    }));
    setSignal((prev) => ({ ...prev, mode: 'auto' }));
  }, []);

  const updateSettings = useCallback((partial: Partial<SystemSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateCameraConfig = useCallback(
    (road: RoadId, partial: Partial<SystemSettings['cameras'][RoadId]>) => {
      setSettings((prev) => ({
        ...prev,
        cameras: {
          ...prev.cameras,
          [road]: { ...prev.cameras[road], ...partial },
        },
      }));
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo(
    () => ({
      activePage,
      setActivePage,
      roads,
      signal,
      emergency,
      settings,
      notifications,
      detectionLogs,
      backendConnected,
      backendStatusText,
      tickCount,
      startSimulation,
      pauseSimulation,
      resetSimulation,
      setSignalMode,
      requestManualPhase,
      triggerSimulatedEmergency,
      grantEmergencyPreemption,
      clearEmergency,
      updateSettings,
      updateCameraConfig,
      markAllNotificationsRead,
      pushNotification,
    }),
    [
      activePage,
      roads,
      signal,
      emergency,
      settings,
      notifications,
      detectionLogs,
      backendConnected,
      backendStatusText,
      tickCount,
      startSimulation,
      pauseSimulation,
      resetSimulation,
      setSignalMode,
      requestManualPhase,
      triggerSimulatedEmergency,
      grantEmergencyPreemption,
      clearEmergency,
      updateSettings,
      updateCameraConfig,
      markAllNotificationsRead,
      pushNotification,
    ]
  );

  return <TrafficContext.Provider value={value}>{children}</TrafficContext.Provider>;
};

export function useTraffic() {
  const ctx = useContext(TrafficContext);
  if (!ctx) throw new Error('useTraffic must be used inside TrafficProvider');
  return ctx;
}
