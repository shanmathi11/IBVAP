import type {
  Camera,
  Incident,
  Alert,
  Track,
  CameraHealthItem,
  EvidenceItem,
  AuditRecord,
  UserAccount
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  // Cameras & Health
  getCameras: () => request<Camera[]>('/api/cameras'),
  getCameraHealth: (id: string) => request<CameraHealthItem>(`/api/cameras/${id}/health`),

  // Incidents & Alerts
  getIncidents: () => request<Incident[]>('/api/incidents'),
  getIncidentById: (id: string) => request<Incident>(`/api/incidents/${id}`),
  getAlerts: () => request<Alert[]>('/api/alerts'),

  // Active Tracks
  getTracks: () => request<Track[]>('/api/tracks'),

  // Evidence & Audit
  getEvidence: () => request<EvidenceItem[]>('/api/evidence'),
  getAuditLogs: () => request<AuditRecord[]>('/api/audit'),
  getUsers: () => request<UserAccount[]>('/api/operators'),

  // Operator Actions
  alertBase15: (incidentId: string) =>
    request<{ success: boolean; timestamp: string }>(`/api/incidents/${incidentId}/alert-base`, {
      method: 'POST'
    }),

  verifyIncident: (incidentId: string, status: string, notes?: string) =>
    request<{ success: boolean; timestamp: string }>(`/api/incidents/${incidentId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ status, notes })
    }),

  resolveIncident: (incidentId: string) =>
    request<{ success: boolean }>(`/api/incidents/${incidentId}/resolve`, {
      method: 'POST'
    })
};

// Real-Time WebSocket Client Integration
export class RealtimeStreamClient {
  private wsAlerts: WebSocket | null = null;
  private wsIncidents: WebSocket | null = null;
  private wsCameras: WebSocket | null = null;

  connectAlerts(onAlert: (alert: Alert) => void) {
    try {
      this.wsAlerts = new WebSocket(`${WS_BASE_URL}/ws/alerts`);
      this.wsAlerts.onmessage = (event) => {
        const data = JSON.parse(event.data);
        onAlert(data);
      };
    } catch (e) {
      console.warn('WebSocket /ws/alerts connection standby');
    }
  }

  connectIncidents(onIncident: (incident: Incident) => void) {
    try {
      this.wsIncidents = new WebSocket(`${WS_BASE_URL}/ws/incidents`);
      this.wsIncidents.onmessage = (event) => {
        const data = JSON.parse(event.data);
        onIncident(data);
      };
    } catch (e) {
      console.warn('WebSocket /ws/incidents connection standby');
    }
  }

  connectCameras(onCameraUpdate: (camera: Camera) => void) {
    try {
      this.wsCameras = new WebSocket(`${WS_BASE_URL}/ws/cameras`);
      this.wsCameras.onmessage = (event) => {
        const data = JSON.parse(event.data);
        onCameraUpdate(data);
      };
    } catch (e) {
      console.warn('WebSocket /ws/cameras connection standby');
    }
  }

  disconnectAll() {
    this.wsAlerts?.close();
    this.wsIncidents?.close();
    this.wsCameras?.close();
  }
}
