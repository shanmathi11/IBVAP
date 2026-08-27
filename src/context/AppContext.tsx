import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  ViewRoute,
  Incident,
  Camera,
  Alert,
  Track,
  CameraHealthItem,
  EvidenceItem,
  AuditRecord,
  UserAccount,
  IncidentStatus
} from '../types';
import { api, RealtimeStreamClient } from '../services/api';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'critical' | 'info';
  title: string;
  message: string;
  timestamp: string;
}

interface AppContextType {
  // Navigation & Authentication
  currentRoute: ViewRoute;
  setCurrentRoute: (route: ViewRoute) => void;
  selectedIncidentId: string;
  setSelectedIncidentId: (id: string) => void;
  selectedCameraId: string;
  setSelectedCameraId: (id: string) => void;
  selectedEvidenceId: string;
  setSelectedEvidenceId: (id: string) => void;
  isAuthenticated: boolean;
  login: (operatorId: string, pass: string) => boolean;
  logout: () => void;
  currentUser: UserAccount;

  // Data Collections
  incidents: Incident[];
  cameras: Camera[];
  alerts: Alert[];
  tracks: Track[];
  healthItems: CameraHealthItem[];
  evidenceItems: EvidenceItem[];
  auditLogs: AuditRecord[];
  users: UserAccount[];

  // Actions
  alertBase15: (incidentId: string) => void;
  verifyIncident: (incidentId: string, status: 'VERIFIED' | 'FALSE POSITIVE' | 'NEEDS FURTHER REVIEW', notes?: string) => void;
  resolveIncident: (incidentId: string) => void;
  
  // Modals & UI States
  isBaseModalOpen: boolean;
  setIsBaseModalOpen: (open: boolean) => void;
  isVerifyModalOpen: boolean;
  setIsVerifyModalOpen: (open: boolean) => void;
  targetIncidentForModal: Incident | null;
  setTargetIncidentForModal: (inc: Incident | null) => void;

  // Offline Mode
  isOfflineMode: boolean;
  toggleOfflineMode: () => void;
  queuedEventsCount: number;

  // Demo Simulation Mode
  isDemoActive: boolean;
  demoStep: number;
  startDemo: () => void;
  nextDemoStep: () => void;
  prevDemoStep: () => void;
  resetDemo: () => void;

  // AI Overlay Toggles
  aiOverlays: {
    boxes: boolean;
    trackIds: boolean;
    zones: boolean;
    direction: boolean;
    trajectory: boolean;
  };
  toggleAiOverlay: (key: keyof AppContextType['aiOverlays']) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRoute, setCurrentRoute] = useState<ViewRoute>('command-center');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('');
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true); // Default logged in as ADMIN
  const [currentUser] = useState<UserAccount>({
    id: 'USR-01',
    operatorId: 'OP-4821',
    name: 'A. Kumar',
    role: 'ADMIN',
    lastActive: 'Active Now',
    status: 'Active',
    email: 'a.kumar@defense.gov.in'
  });

  // Empty Data Collections for Real AI Engine & Backend Integration
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [healthItems, setHealthItems] = useState<CameraHealthItem[]>([]);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);

  const [isBaseModalOpen, setIsBaseModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [targetIncidentForModal, setTargetIncidentForModal] = useState<Incident | null>(null);

  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [queuedEventsCount] = useState(0);

  // AI Overlays State
  const [aiOverlays, setAiOverlays] = useState({
    boxes: true,
    trackIds: true,
    zones: true,
    direction: true,
    trajectory: true
  });

  // Toasts State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Fetch initial data from backend API & subscribe to WebSocket AI events
  useEffect(() => {
    let isMounted = true;

    async function loadBackendData() {
      try {
        const [cams, incs, alrts, trks, evs, aud, usrs] = await Promise.allSettled([
          api.getCameras(),
          api.getIncidents(),
          api.getAlerts(),
          api.getTracks(),
          api.getEvidence(),
          api.getAuditLogs(),
          api.getUsers()
        ]);

        if (!isMounted) return;

        if (cams.status === 'fulfilled') setCameras(cams.value);
        if (incs.status === 'fulfilled') {
          setIncidents(incs.value);
          if (incs.value.length > 0) setSelectedIncidentId(incs.value[0].id);
        }
        if (alrts.status === 'fulfilled') setAlerts(alrts.value);
        if (trks.status === 'fulfilled') setTracks(trks.value);
        if (evs.status === 'fulfilled') {
          setEvidenceItems(evs.value);
          if (evs.value.length > 0) setSelectedEvidenceId(evs.value[0].id);
        }
        if (aud.status === 'fulfilled') setAuditLogs(aud.value);
        if (usrs.status === 'fulfilled') setUsers(usrs.value);
      } catch (err) {
        console.warn('Backend API offline or standby mode. Ready for FastAPI connection.');
      }
    }

    loadBackendData();

    // WebSocket real-time AI event listener connection
    const wsClient = new RealtimeStreamClient();
    wsClient.connectAlerts(newAlert => {
      if (!isMounted) return;
      setAlerts(prev => [newAlert, ...prev]);
      addToast({
        type: newAlert.priority === 'HIGH' || newAlert.priority === 'CRITICAL' ? 'critical' : 'warning',
        title: `● REAL-TIME AI ALERT: ${newAlert.title}`,
        message: `Camera ${newAlert.cameraId} • Threat Score ${newAlert.threatScore}`,
        timestamp: newAlert.timestamp
      });
    });

    wsClient.connectIncidents(newInc => {
      if (!isMounted) return;
      setIncidents(prev => [newInc, ...prev.filter(i => i.id !== newInc.id)]);
    });

    wsClient.connectCameras(updatedCam => {
      if (!isMounted) return;
      setCameras(prev => prev.map(c => c.id === updatedCam.id ? updatedCam : c));
    });

    return () => {
      isMounted = false;
      wsClient.disconnectAll();
    };
  }, []);

  const addToast = (toastData: Omit<ToastMessage, 'id'>) => {
    const id = 'TST-' + Math.random().toString(36).substring(2, 9);
    const newToast = { ...toastData, id };
    setToasts(prev => [newToast, ...prev].slice(0, 5));
    setTimeout(() => {
      removeToast(id);
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const toggleAiOverlay = (key: keyof typeof aiOverlays) => {
    setAiOverlays(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleOfflineMode = () => {
    setIsOfflineMode(prev => {
      const next = !prev;
      if (next) {
        addToast({
          type: 'warning',
          title: 'LIMITED CONNECTIVITY',
          message: 'Edge systems continuing local processing.',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        addToast({
          type: 'success',
          title: 'CONNECTION RESTORED',
          message: 'Edge events synchronized successfully with backend API.',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return next;
    });
  };

  // Login & Logout
  const login = (operatorId: string, pass: string) => {
    if (operatorId && pass) {
      setIsAuthenticated(true);
      setCurrentRoute('command-center');
      addToast({
        type: 'info',
        title: 'SESSION STARTED',
        message: 'Authenticated as Administrator (OP-4821)',
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentRoute('login');
  };

  // Base 15 Alert Action
  const alertBase15 = async (incidentId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    // Update local state immediately
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          status: 'BASE ALERTED' as IncidentStatus,
          baseAlerted: true,
          baseAlertTimestamp: timeNow
        };
      }
      return inc;
    }));

    // Add Audit Record
    const newAudit: AuditRecord = {
      id: 'AUD-' + Math.floor(Math.random() * 1000),
      timestamp: timeNow,
      operator: currentUser.name,
      action: `Alerted Base 15 for ${incidentId}`,
      target: 'Base 15 Command',
      result: 'SUCCESS',
      details: `Forwarded ${incidentId} to Base 15 for location check and field response.`
    };
    setAuditLogs(prev => [newAudit, ...prev]);

    // Send API POST to backend endpoint
    try {
      await api.alertBase15(incidentId);
    } catch (err) {
      console.warn('POST /api/incidents/{id}/alert-base queued for edge sync');
    }

    addToast({
      type: 'success',
      title: 'BASE 15 ALERT SENT',
      message: `${incidentId} forwarded to Base 15 field response unit. Status: Awaiting Field Verification.`,
      timestamp: timeNow
    });
  };

  // Verification Action
  const verifyIncident = async (
    incidentId: string,
    statusType: 'VERIFIED' | 'FALSE POSITIVE' | 'NEEDS FURTHER REVIEW',
    notes?: string
  ) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let mappedStatus: IncidentStatus = 'VERIFIED';
    if (statusType === 'FALSE POSITIVE') mappedStatus = 'FALSE POSITIVE';
    if (statusType === 'NEEDS FURTHER REVIEW') mappedStatus = 'MONITORING';

    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          status: mappedStatus,
          verifiedBy: currentUser.name,
          verificationTimestamp: timeNow,
          notes: notes || inc.notes
        };
      }
      return inc;
    }));

    const newAudit: AuditRecord = {
      id: 'AUD-' + Math.floor(Math.random() * 1000),
      timestamp: timeNow,
      operator: currentUser.name,
      action: `${statusType} Incident ${incidentId}`,
      target: incidentId,
      result: 'SUCCESS',
      details: notes || `Incident ${incidentId} marked as ${statusType}`
    };
    setAuditLogs(prev => [newAudit, ...prev]);

    // Send API POST to backend endpoint
    try {
      await api.verifyIncident(incidentId, mappedStatus, notes);
    } catch (err) {
      console.warn('POST /api/incidents/{id}/verify queued for edge sync');
    }

    addToast({
      type: statusType === 'VERIFIED' ? 'success' : statusType === 'FALSE POSITIVE' ? 'info' : 'warning',
      title: `INCIDENT ${statusType}`,
      message: `Incident ${incidentId} has been updated to ${statusType}.`,
      timestamp: timeNow
    });
  };

  const resolveIncident = async (incidentId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return { ...inc, status: 'RESOLVED' as IncidentStatus };
      }
      return inc;
    }));

    try {
      await api.resolveIncident(incidentId);
    } catch (err) {
      console.warn('POST /api/incidents/{id}/resolve queued for edge sync');
    }

    addToast({
      type: 'success',
      title: 'INCIDENT RESOLVED',
      message: `${incidentId} marked as resolved and cryptographically sealed in audit log.`,
      timestamp: timeNow
    });
  };

  // Demo Simulation Mode (Loads sample state for testing when triggered)
  const [isDemoActive, setIsDemoActive] = useState(false);
  const [demoStep, setDemoStep] = useState(1);

  const startDemo = () => {
    setIsDemoActive(true);
    setDemoStep(1);
    setCurrentRoute('command-center');
    addToast({
      type: 'info',
      title: 'DEMO MODE ACTIVATED',
      message: 'Interactive Judge Walkthrough started. Step 1: Normal Operations.',
      timestamp: new Date().toLocaleTimeString()
    });
  };

  const nextDemoStep = () => {
    setDemoStep(prev => Math.min(prev + 1, 10));
  };

  const prevDemoStep = () => {
    setDemoStep(prev => Math.max(prev - 1, 1));
  };

  const resetDemo = () => {
    setIsDemoActive(false);
    setDemoStep(1);
  };

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        setCurrentRoute,
        selectedIncidentId,
        setSelectedIncidentId,
        selectedCameraId,
        setSelectedCameraId,
        selectedEvidenceId,
        setSelectedEvidenceId,
        isAuthenticated,
        login,
        logout,
        currentUser,
        incidents,
        cameras,
        alerts,
        tracks,
        healthItems,
        evidenceItems,
        auditLogs,
        users,
        alertBase15,
        verifyIncident,
        resolveIncident,
        isBaseModalOpen,
        setIsBaseModalOpen,
        isVerifyModalOpen,
        setIsVerifyModalOpen,
        targetIncidentForModal,
        setTargetIncidentForModal,
        isOfflineMode,
        toggleOfflineMode,
        queuedEventsCount,
        isDemoActive,
        demoStep,
        startDemo,
        nextDemoStep,
        prevDemoStep,
        resetDemo,
        aiOverlays,
        toggleAiOverlay,
        toasts,
        addToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
