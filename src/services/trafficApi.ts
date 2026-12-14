import {
  DataSourceMode,
  EmergencyState,
  HourlyTrafficPoint,
  RoadApproachData,
  RoadId,
  SignalControllerState,
} from '../types/traffic';

/**
 * Future Python Flask + YOLO/OpenCV Integration Layer.
 *
 * By default, the application uses the in-browser simulated traffic engine.
 * When a Python Flask backend is running, toggling `useSimulatedData` to false
 * in Settings routes API requests to these exact REST & WebSocket endpoints.
 */
export const API_ENDPOINTS = {
  trafficCounts: '/api/traffic/counts',
  trafficDensity: '/api/traffic/density',
  camerasStatus: '/api/cameras/status',
  signalsStatus: '/api/signals/status',
  analytics: '/api/analytics',
  emergencyStatus: '/api/emergency/status',
  wsTraffic: '/ws/traffic',
} as const;

export interface ApiResponse<T> {
  ok: boolean;
  dataSource: DataSourceMode;
  endpoint: string;
  timestamp: string;
  data: T | null;
  error?: string;
}

export interface BackendCountsPayload {
  roads: Record<
    RoadId,
    {
      total: number;
      car: number;
      motorcycle: number;
      bus: number;
      truck: number;
      bicycle: number;
    }
  >;
}

export interface BackendDensityPayload {
  roads: Record<
    RoadId,
    {
      density: 'Low' | 'Medium' | 'High';
      densityPercent: number;
      queueLengthMeters: number;
    }
  >;
}

export interface BackendCamerasPayload {
  cameras: Record<
    RoadId,
    {
      cameraId: string;
      online: boolean;
      fps: number;
      resolution: string;
    }
  >;
}

export interface BackendAnalyticsPayload {
  hourly: HourlyTrafficPoint[];
}

export class TrafficApiClient {
  private baseUrl: string;
  private wsEndpoint: string;
  private useSimulated: boolean;

  constructor(baseUrl = 'http://localhost:5000', wsEndpoint = 'ws://localhost:5000/ws/traffic', useSimulated = true) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.wsEndpoint = wsEndpoint;
    this.useSimulated = useSimulated;
  }

  updateConfig(baseUrl: string, wsEndpoint: string, useSimulated: boolean) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.wsEndpoint = wsEndpoint;
    this.useSimulated = useSimulated;
  }

  private async request<T>(endpoint: string): Promise<ApiResponse<T>> {
    const timestamp = new Date().toISOString();
    if (this.useSimulated) {
      return {
        ok: true,
        dataSource: 'simulated',
        endpoint,
        timestamp,
        data: null,
      };
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const json = (await res.json()) as T;
      return {
        ok: true,
        dataSource: 'backend',
        endpoint,
        timestamp,
        data: json,
      };
    } catch (err) {
      return {
        ok: false,
        dataSource: 'simulated',
        endpoint,
        timestamp,
        data: null,
        error: err instanceof Error ? err.message : 'Flask backend unreachable',
      };
    }
  }

  fetchTrafficCounts(): Promise<ApiResponse<BackendCountsPayload>> {
    return this.request<BackendCountsPayload>(API_ENDPOINTS.trafficCounts);
  }

  fetchTrafficDensity(): Promise<ApiResponse<BackendDensityPayload>> {
    return this.request<BackendDensityPayload>(API_ENDPOINTS.trafficDensity);
  }

  fetchCamerasStatus(): Promise<ApiResponse<BackendCamerasPayload>> {
    return this.request<BackendCamerasPayload>(API_ENDPOINTS.camerasStatus);
  }

  fetchSignalsStatus(): Promise<ApiResponse<SignalControllerState>> {
    return this.request<SignalControllerState>(API_ENDPOINTS.signalsStatus);
  }

  fetchAnalytics(): Promise<ApiResponse<BackendAnalyticsPayload>> {
    return this.request<BackendAnalyticsPayload>(API_ENDPOINTS.analytics);
  }

  fetchEmergencyStatus(): Promise<ApiResponse<EmergencyState>> {
    return this.request<EmergencyState>(API_ENDPOINTS.emergencyStatus);
  }

  connectTrafficSocket(
    onMessage: (payload: Partial<{ roads: Record<RoadId, RoadApproachData>; signal: SignalControllerState }>) => void,
    onStatusChange: (connected: boolean, detail: string) => void
  ): () => void {
    if (this.useSimulated) {
      onStatusChange(false, 'Simulated Stream Active (No Flask WebSocket connected)');
      return () => {};
    }

    try {
      const ws = new WebSocket(this.wsEndpoint);
      ws.onopen = () => onStatusChange(true, `Connected to ${this.wsEndpoint}`);
      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          onMessage(parsed);
        } catch {
          // Ignore malformed frame
        }
      };
      ws.onerror = () => onStatusChange(false, `WebSocket error on ${this.wsEndpoint}`);
      ws.onclose = () => onStatusChange(false, 'WebSocket disconnected — using simulated fallback');
      return () => ws.close();
    } catch {
      onStatusChange(false, 'WebSocket initialization failed — using simulated fallback');
      return () => {};
    }
  }
}

export const trafficApi = new TrafficApiClient();
