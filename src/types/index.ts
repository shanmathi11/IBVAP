export type IncidentStatus = 
  | 'NEW'
  | 'AWAITING VERIFICATION'
  | 'VERIFIED'
  | 'BASE ALERTED'
  | 'FIELD RESPONSE'
  | 'RESOLVED'
  | 'FALSE POSITIVE'
  | 'ESCALATED'
  | 'MONITORING';

export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ThreatFactor {
  label: string;
  score: number;
  description: string;
}

export interface Camera {
  id: string;
  name: string;
  sector: string;
  zone: string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  fps: number;
  resolution: string;
  latencyMs: number;
  qualityPct: number;
  frameAgeSec: number;
  ipAddress: string;
  activeTracksCount: number;
  aiActive: boolean;
  lat: number;
  lng: number;
  previewImage?: string;
  currentEvent?: string;
}

export interface Track {
  id: string;
  objectType: 'Person' | 'Vehicle' | 'Group' | 'Animal';
  cameraId: string;
  cameraName: string;
  sector: string;
  zone: string;
  direction: string;
  durationSec: number;
  threatScore: number;
  status: ThreatLevel;
  confidencePct: number;
  speedKmh?: number;
  behaviourSequence: string[];
  lat: number;
  lng: number;
}

export interface Incident {
  id: string; // e.g. #1042
  title: string; // Restricted Zone Entry
  cameraId: string;
  cameraName: string;
  sector: string; // Sector Alpha
  zone: string; // Zone A
  location: string; // Sector Alpha - Zone A
  trackId: string; // #101
  objectType: string; // Person
  timestamp: string; // 27 Aug 2026 — 14:32:18
  timeAgo: string; // 14:32:18
  threatScore: number; // 78
  threatLevel: ThreatLevel; // HIGH
  confidencePct: number; // 93%
  direction: string; // North-East
  durationSec: number; // 18 seconds
  status: IncidentStatus;
  verifiedBy?: string; // A. Kumar
  verificationTimestamp?: string;
  baseAlerted?: boolean;
  baseAlertTimestamp?: string;
  behaviourSequence: string[]; // ['Approach', 'Stop', 'Loiter', 'Zone Entry']
  threatFactors: ThreatFactor[];
  evidenceHash: string; // a81f...93cd
  evidenceSizeMb: number;
  notes?: string;
}

export interface Alert {
  id: string;
  priority: ThreatLevel;
  title: string;
  cameraId: string;
  trackId: string;
  timestamp: string;
  threatScore: number;
  status: string;
  read: boolean;
}

export interface CameraHealthItem {
  id: string;
  name: string;
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
  fps: number;
  frameAgeSec: number;
  qualityPct: number;
  connectivity: 'Excellent' | 'Degraded' | 'Offline';
  freezeDetected: boolean;
  blackScreenDetected: boolean;
  blurDetected: boolean;
  lastFrameAgo: string;
}

export interface BehaviourPattern {
  trackId: string;
  objectType: string;
  cameraId: string;
  sequence: string[];
  threatContribution: number;
  riskCategory: string;
  timestamp: string;
}

export interface RoutePrediction {
  trackId: string;
  currentCamera: string;
  currentZone: string;
  direction: string;
  likelyNextZone: string;
  probabilityPct: number;
  alternativeZone: string;
  alternativeProbabilityPct: number;
}

export interface EvidenceItem {
  id: string; // EV-1042
  incidentId: string; // #1042
  cameraId: string;
  timestamp: string;
  threatLevel: ThreatLevel;
  integrityVerified: boolean;
  sha256Hash: string;
  fileSizeBytes: number;
  videoDurationSec: number;
  notes: string;
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  target: string; // Incident #1042
  result: 'SUCCESS' | 'FAILED' | 'AUTOMATED';
  details: string;
}

export interface UserAccount {
  id: string;
  operatorId: string;
  name: string;
  role: 'ADMIN'; // Single ADMIN role strictly as specified
  lastActive: string;
  status: 'Active' | 'Inactive';
  email: string;
}

export type ViewRoute = 
  | 'login'
  | 'command-center'
  | 'live-operations'
  | 'map'
  | 'cameras'
  | 'camera-detail'
  | 'tracks'
  | 'incidents'
  | 'incident-detail'
  | 'evidence'
  | 'evidence-detail'
  | 'camera-health'
  | 'analytics'
  | 'behaviour'
  | 'routes'
  | 'users'
  | 'audit'
  | 'settings';
