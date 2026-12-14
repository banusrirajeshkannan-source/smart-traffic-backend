export type RoadId = 'north' | 'south' | 'east' | 'west';

export type NavPage =
  | 'dashboard'
  | 'live-monitoring'
  | 'vehicle-detection'
  | 'analytics'
  | 'signal-management'
  | 'emergency'
  | 'reports'
  | 'settings';

export type VehicleCategory = 'car' | 'motorcycle' | 'bus' | 'truck' | 'bicycle';

export type DensityLevel = 'Low' | 'Medium' | 'High';

export type SignalColor = 'red' | 'yellow' | 'green';

export type PhaseState = 'GREEN' | 'YELLOW' | 'ALL_RED';

export type DataSourceMode = 'simulated' | 'backend';

export interface VehicleBreakdown {
  car: number;
  motorcycle: number;
  bus: number;
  truck: number;
  bicycle: number;
}

export interface DetectedObject {
  trackingId: string;
  road: RoadId;
  category: VehicleCategory;
  confidence: number;
  bbox: {
    x: number; // percentage 0..100
    y: number; // percentage 0..100
    w: number; // percentage 0..100
    h: number; // percentage 0..100
  };
  lane: 1 | 2 | 3;
  speedKmh: number;
  timestamp: string;
}

export interface RoadApproachData {
  id: RoadId;
  label: string;
  shortLabel: string;
  directionLabel: string;
  cameraId: string;
  cameraName: string;
  cameraOnline: boolean;
  cameraImage: string;
  fps: number;
  resolution: string;
  counts: VehicleBreakdown;
  totalVehicles: number;
  density: DensityLevel;
  densityPercent: number;
  queueLengthMeters: number;
  waitingTimeSec: number;
  priorityScore: number;
  assignedGreenSec: number;
  trendPercent: number;
  signalColor: SignalColor;
  detections: DetectedObject[];
}

export interface SignalControllerState {
  activeRoad: RoadId;
  nextRoad: RoadId | null;
  phaseState: PhaseState;
  remainingSec: number;
  totalPhaseSec: number;
  mode: 'auto' | 'manual';
  simulationRunning: boolean;
  cycleCount: number;
  conflictInterlockOk: boolean;
  starvationGuardTriggered: boolean;
  lastDecisionReason: string;
  phaseHistory: {
    id: string;
    road: RoadId;
    allocatedSec: number;
    reason: string;
    timestamp: string;
  }[];
}

export interface EmergencyAlertItem {
  id: string;
  vehicleCategory: 'Ambulance' | 'Fire Engine' | 'Police Escort';
  road: RoadId;
  confidence: number;
  priorityStatus: 'Preemption Active' | 'Corridor Cleared' | 'Resolved' | 'Standby';
  timestamp: string;
  simulated: boolean;
  notes: string;
}

export interface EmergencyState {
  active: boolean;
  simulated: boolean;
  vehicleCategory: 'Ambulance' | 'Fire Engine' | 'Police Escort';
  confidence: number;
  road: RoadId;
  etaSec: number;
  priorityStatus: 'Standby' | 'Preemption Requested' | 'Corridor Cleared';
  alerts: EmergencyAlertItem[];
}

export interface HourlyTrafficPoint {
  hour: string;
  north: number;
  south: number;
  east: number;
  west: number;
  avgWaitSec: number;
  congestionIndex: number;
}

export interface HistoricalReportRow {
  id: string;
  date: string;
  dayLabel: string;
  totalVehicles: number;
  north: number;
  south: number;
  east: number;
  west: number;
  peakHour: string;
  avgWaitSec: number;
  congestionLevel: DensityLevel;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  timestamp: string;
  read: boolean;
}

export interface CameraConfigItem {
  id: string;
  name: string;
  enabled: boolean;
  fps: number;
  resolution: string;
}

export interface SystemSettings {
  minGreenSec: number;
  maxGreenSec: number;
  yellowSec: number;
  allRedSec: number;
  maxWaitStarvationSec: number;
  mediumDensityThreshold: number;
  highDensityThreshold: number;
  notificationsEnabled: boolean;
  soundAlerts: boolean;
  showBoundingBoxes: boolean;
  compactTables: boolean;
  themeContrast: 'standard' | 'high-contrast';
  apiBaseUrl: string;
  wsEndpoint: string;
  useSimulatedData: boolean;
  cameras: Record<RoadId, CameraConfigItem>;
}

export interface DetectionLogEntry {
  id: string;
  trackingId: string;
  road: RoadId;
  category: VehicleCategory;
  confidence: number;
  lane: number;
  timestamp: string;
  simulated: boolean;
}
