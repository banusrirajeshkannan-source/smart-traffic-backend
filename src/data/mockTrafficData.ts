import {
  DetectedObject,
  DetectionLogEntry,
  EmergencyAlertItem,
  HistoricalReportRow,
  HourlyTrafficPoint,
  NotificationItem,
  RoadApproachData,
  RoadId,
  SystemSettings,
  VehicleBreakdown,
  VehicleCategory,
} from '../types/traffic';

export const ROAD_ORDER: RoadId[] = ['north', 'east', 'south', 'west'];

export const DEFAULT_SETTINGS: SystemSettings = {
  minGreenSec: 12,
  maxGreenSec: 45,
  yellowSec: 3,
  allRedSec: 2,
  maxWaitStarvationSec: 65,
  mediumDensityThreshold: 12,
  highDensityThreshold: 20,
  notificationsEnabled: true,
  soundAlerts: false,
  showBoundingBoxes: true,
  compactTables: false,
  themeContrast: 'standard',
  apiBaseUrl: 'http://localhost:5000',
  wsEndpoint: 'ws://localhost:5000/ws/traffic',
  useSimulatedData: true,
  cameras: {
    north: { id: 'CAM-N01', name: 'North Road Camera', enabled: true, fps: 30, resolution: '1920x1080' },
    south: { id: 'CAM-S02', name: 'South Road Camera', enabled: true, fps: 30, resolution: '1920x1080' },
    east: { id: 'CAM-E03', name: 'East Road Camera', enabled: true, fps: 30, resolution: '1920x1080' },
    west: { id: 'CAM-W04', name: 'West Road Camera', enabled: true, fps: 24, resolution: '1920x1080' },
  },
};

export function sumBreakdown(c: VehicleBreakdown): number {
  return c.car + c.motorcycle + c.bus + c.truck + c.bicycle;
}

export function computeDensity(
  total: number,
  mediumThreshold: number,
  highThreshold: number
): { level: 'Low' | 'Medium' | 'High'; percent: number } {
  const percent = Math.min(100, Math.round((total / (highThreshold + 8)) * 100));
  if (total >= highThreshold) return { level: 'High', percent };
  if (total >= mediumThreshold) return { level: 'Medium', percent };
  return { level: 'Low', percent };
}

export function computePriorityAndGreen(
  counts: VehicleBreakdown,
  waitingTimeSec: number,
  settings: SystemSettings
): { priorityScore: number; assignedGreenSec: number; starvationTriggered: boolean } {
  const weightedDemand =
    counts.car * 1.0 +
    counts.motorcycle * 0.65 +
    counts.bus * 2.3 +
    counts.truck * 2.1 +
    counts.bicycle * 0.45;

  const starvationTriggered = waitingTimeSec >= settings.maxWaitStarvationSec;
  const waitBonus = starvationTriggered ? 120 : waitingTimeSec * 0.7;
  const priorityScore = Math.round(weightedDemand * 2.5 + waitBonus);

  const total = sumBreakdown(counts);
  const ratio = Math.min(1, total / (settings.highDensityThreshold + 10));
  const rawGreen =
    settings.minGreenSec + Math.round(ratio * (settings.maxGreenSec - settings.minGreenSec));
  const assignedGreenSec = Math.max(
    settings.minGreenSec,
    Math.min(settings.maxGreenSec, rawGreen)
  );

  return { priorityScore, assignedGreenSec, starvationTriggered };
}

export function generateDetectionsForRoad(
  road: RoadId,
  counts: VehicleBreakdown,
  seedOffset = 0
): DetectedObject[] {
  const categories: VehicleCategory[] = ['car', 'motorcycle', 'bus', 'truck', 'bicycle'];
  const items: DetectedObject[] = [];
  let idx = 0;

  for (const cat of categories) {
    const num = Math.min(counts[cat], cat === 'car' ? 5 : 2);
    for (let i = 0; i < num; i++) {
      const hash = (idx * 37 + seedOffset * 13 + road.charCodeAt(0) * 7) % 100;
      const lane = ((idx % 3) + 1) as 1 | 2 | 3;
      const laneCenter = lane === 1 ? 26 : lane === 2 ? 50 : 74;
      const yPos = 24 + ((idx * 17 + (seedOffset % 3) * 4) % 52);
      const scale = 0.75 + (yPos / 100) * 0.55;

      const sizeMap: Record<VehicleCategory, { w: number; h: number }> = {
        car: { w: 13 * scale, h: 14 * scale },
        motorcycle: { w: 7 * scale, h: 10 * scale },
        bus: { w: 18 * scale, h: 22 * scale },
        truck: { w: 17 * scale, h: 20 * scale },
        bicycle: { w: 6 * scale, h: 9 * scale },
      };

      const dims = sizeMap[cat];
      const x = Math.max(8, Math.min(82, laneCenter - dims.w / 2 + ((hash % 7) - 3)));
      const y = Math.max(18, Math.min(76, yPos));

      items.push({
        trackingId: `TRK-${road[0].toUpperCase()}${100 + idx * 7 + (seedOffset % 9)}`,
        road,
        category: cat,
        confidence: Number((0.86 + ((hash % 13) / 100)).toFixed(2)),
        bbox: {
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          w: Number(dims.w.toFixed(1)),
          h: Number(dims.h.toFixed(1)),
        },
        lane,
        speedKmh: cat === 'bicycle' ? 14 : 22 + (hash % 24),
        timestamp: new Date().toLocaleTimeString(),
      });
      idx++;
    }
  }
  return items;
}

export function createInitialRoads(settings: SystemSettings = DEFAULT_SETTINGS): Record<RoadId, RoadApproachData> {
  const baseConfigs: Record<
    RoadId,
    {
      label: string;
      shortLabel: string;
      directionLabel: string;
      cameraImage: string;
      counts: VehicleBreakdown;
      waitingTimeSec: number;
      trendPercent: number;
      signalColor: 'green' | 'red';
    }
  > = {
    north: {
      label: 'North Road Camera',
      shortLabel: 'North',
      directionLabel: 'NB -> SB Approach',
      cameraImage: '/cameras/north.jpg',
      counts: { car: 12, motorcycle: 4, bus: 2, truck: 1, bicycle: 1 },
      waitingTimeSec: 0,
      trendPercent: 6.4,
      signalColor: 'green',
    },
    east: {
      label: 'East Road Camera',
      shortLabel: 'East',
      directionLabel: 'EB -> WB Approach',
      cameraImage: '/cameras/east.jpg',
      counts: { car: 14, motorcycle: 5, bus: 1, truck: 3, bicycle: 1 },
      waitingTimeSec: 28,
      trendPercent: 11.2,
      signalColor: 'red',
    },
    south: {
      label: 'South Road Camera',
      shortLabel: 'South',
      directionLabel: 'SB -> NB Approach',
      cameraImage: '/cameras/south.jpg',
      counts: { car: 9, motorcycle: 3, bus: 1, truck: 1, bicycle: 0 },
      waitingTimeSec: 19,
      trendPercent: -2.8,
      signalColor: 'red',
    },
    west: {
      label: 'West Road Camera',
      shortLabel: 'West',
      directionLabel: 'WB -> EB Approach',
      cameraImage: '/cameras/west.jpg',
      counts: { car: 6, motorcycle: 2, bus: 0, truck: 1, bicycle: 0 },
      waitingTimeSec: 42,
      trendPercent: -5.1,
      signalColor: 'red',
    },
  };

  const result = {} as Record<RoadId, RoadApproachData>;
  for (const id of ROAD_ORDER) {
    const cfg = baseConfigs[id];
    const cam = settings.cameras[id];
    const total = sumBreakdown(cfg.counts);
    const density = computeDensity(
      total,
      settings.mediumDensityThreshold,
      settings.highDensityThreshold
    );
    const { priorityScore, assignedGreenSec } = computePriorityAndGreen(
      cfg.counts,
      cfg.waitingTimeSec,
      settings
    );

    result[id] = {
      id,
      label: cam.name,
      shortLabel: cfg.shortLabel,
      directionLabel: cfg.directionLabel,
      cameraId: cam.id,
      cameraName: cam.name,
      cameraOnline: cam.enabled,
      cameraImage: cfg.cameraImage,
      fps: cam.fps,
      resolution: cam.resolution,
      counts: { ...cfg.counts },
      totalVehicles: total,
      density: density.level,
      densityPercent: density.percent,
      queueLengthMeters: Math.round(total * 4.6),
      waitingTimeSec: cfg.waitingTimeSec,
      priorityScore,
      assignedGreenSec,
      trendPercent: cfg.trendPercent,
      signalColor: cfg.signalColor,
      detections: generateDetectionsForRoad(id, cfg.counts, 1),
    };
  }
  return result;
}

export const SAMPLE_HOURLY_ANALYTICS: HourlyTrafficPoint[] = [
  { hour: '06:00', north: 110, south: 95, east: 120, west: 80, avgWaitSec: 14, congestionIndex: 24 },
  { hour: '08:00', north: 340, south: 295, east: 380, west: 250, avgWaitSec: 38, congestionIndex: 78 },
  { hour: '10:00', north: 260, south: 230, east: 290, west: 210, avgWaitSec: 26, congestionIndex: 55 },
  { hour: '12:00', north: 290, south: 270, east: 310, west: 240, avgWaitSec: 31, congestionIndex: 63 },
  { hour: '14:00', north: 245, south: 220, east: 265, west: 195, avgWaitSec: 24, congestionIndex: 51 },
  { hour: '16:00', north: 330, south: 290, east: 360, west: 275, avgWaitSec: 36, congestionIndex: 74 },
  { hour: '18:00', north: 410, south: 355, east: 440, west: 315, avgWaitSec: 44, congestionIndex: 88 },
  { hour: '20:00', north: 235, south: 205, east: 260, west: 185, avgWaitSec: 22, congestionIndex: 47 },
  { hour: '22:00', north: 140, south: 125, east: 155, west: 105, avgWaitSec: 15, congestionIndex: 28 },
];

export const SAMPLE_HISTORICAL_REPORTS: HistoricalReportRow[] = [
  {
    id: 'REP-01',
    date: '2026-12-04',
    dayLabel: 'Friday (Demo)',
    totalVehicles: 14820,
    north: 4120,
    south: 3490,
    east: 4460,
    west: 2750,
    peakHour: '18:00 - 19:00',
    avgWaitSec: 29,
    congestionLevel: 'High',
  },
  {
    id: 'REP-02',
    date: '2026-12-03',
    dayLabel: 'Thursday (Demo)',
    totalVehicles: 13940,
    north: 3890,
    south: 3310,
    east: 4180,
    west: 2560,
    peakHour: '17:30 - 18:30',
    avgWaitSec: 27,
    congestionLevel: 'High',
  },
  {
    id: 'REP-03',
    date: '2026-12-02',
    dayLabel: 'Wednesday (Demo)',
    totalVehicles: 13180,
    north: 3640,
    south: 3150,
    east: 3920,
    west: 2470,
    peakHour: '08:30 - 09:30',
    avgWaitSec: 24,
    congestionLevel: 'Medium',
  },
  {
    id: 'REP-04',
    date: '2026-12-01',
    dayLabel: 'Tuesday (Demo)',
    totalVehicles: 12890,
    north: 3520,
    south: 3090,
    east: 3840,
    west: 2440,
    peakHour: '08:15 - 09:15',
    avgWaitSec: 23,
    congestionLevel: 'Medium',
  },
  {
    id: 'REP-05',
    date: '2026-11-30',
    dayLabel: 'Monday (Demo)',
    totalVehicles: 14110,
    north: 3950,
    south: 3380,
    east: 4210,
    west: 2570,
    peakHour: '08:00 - 09:00',
    avgWaitSec: 28,
    congestionLevel: 'High',
  },
  {
    id: 'REP-06',
    date: '2026-11-29',
    dayLabel: 'Sunday (Demo)',
    totalVehicles: 9640,
    north: 2680,
    south: 2310,
    east: 2890,
    west: 1760,
    peakHour: '16:30 - 17:30',
    avgWaitSec: 17,
    congestionLevel: 'Low',
  },
  {
    id: 'REP-07',
    date: '2026-11-28',
    dayLabel: 'Saturday (Demo)',
    totalVehicles: 11250,
    north: 3120,
    south: 2690,
    east: 3380,
    west: 2060,
    peakHour: '17:00 - 18:00',
    avgWaitSec: 21,
    congestionLevel: 'Medium',
  },
];

export const INITIAL_EMERGENCY_ALERTS: EmergencyAlertItem[] = [
  {
    id: 'EMG-904',
    vehicleCategory: 'Ambulance',
    road: 'east',
    confidence: 0.96,
    priorityStatus: 'Resolved',
    timestamp: '15:42:18',
    simulated: true,
    notes: 'Simulated emergency preemption cleared East corridor in 11s.',
  },
  {
    id: 'EMG-903',
    vehicleCategory: 'Fire Engine',
    road: 'north',
    confidence: 0.93,
    priorityStatus: 'Resolved',
    timestamp: '14:19:05',
    simulated: true,
    notes: 'Simulated priority request completed without conflicting greens.',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NOTIF-1',
    title: 'Simulation Engine Active',
    message: 'All 4 intersection cameras are streaming simulated telemetry (no backend connected).',
    severity: 'info',
    timestamp: 'Just now',
    read: false,
  },
  {
    id: 'NOTIF-2',
    title: 'High Congestion on East Approach',
    message: 'CAM-E03 detected 24 queued vehicles. Adaptive controller increased green allocation.',
    severity: 'warning',
    timestamp: '2m ago',
    read: false,
  },
  {
    id: 'NOTIF-3',
    title: 'Conflict Interlock Verified',
    message: 'All-Red clearance and non-conflicting phase guard verified nominal.',
    severity: 'success',
    timestamp: '5m ago',
    read: true,
  },
];

export const INITIAL_DETECTION_LOGS: DetectionLogEntry[] = [
  { id: 'LOG-1', trackingId: 'TRK-N107', road: 'north', category: 'car', confidence: 0.96, lane: 2, timestamp: '16:01:42', simulated: true },
  { id: 'LOG-2', trackingId: 'TRK-E114', road: 'east', category: 'bus', confidence: 0.94, lane: 1, timestamp: '16:01:40', simulated: true },
  { id: 'LOG-3', trackingId: 'TRK-S102', road: 'south', category: 'motorcycle', confidence: 0.91, lane: 3, timestamp: '16:01:38', simulated: true },
  { id: 'LOG-4', trackingId: 'TRK-E121', road: 'east', category: 'truck', confidence: 0.95, lane: 1, timestamp: '16:01:35', simulated: true },
  { id: 'LOG-5', trackingId: 'TRK-W104', road: 'west', category: 'car', confidence: 0.93, lane: 2, timestamp: '16:01:31', simulated: true },
  { id: 'LOG-6', trackingId: 'TRK-N119', road: 'north', category: 'bicycle', confidence: 0.88, lane: 3, timestamp: '16:01:28', simulated: true },
];
