import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { DemoBanner } from './DemoBanner';
import { OfflineBanner } from './OfflineBanner';
import { ToastContainer } from '../common/ToastContainer';
import { BaseAlertModal } from '../common/BaseAlertModal';
import { VerificationModal } from '../common/VerificationModal';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const {
    currentRoute,
    isBaseModalOpen,
    setIsBaseModalOpen,
    isVerifyModalOpen,
    setIsVerifyModalOpen,
    targetIncidentForModal,
    alertBase15,
    verifyIncident
  } = useApp();

  const getPageMeta = () => {
    switch (currentRoute) {
      case 'command-center':
        return { title: 'COMMAND CENTER', desc: 'Real-time border surveillance overview' };
      case 'live-operations':
        return { title: 'LIVE OPERATIONS', desc: 'Multi-camera wall stream & real-time analytics overlay' };
      case 'map':
        return { title: 'BORDER MAP', desc: 'Full operational geospatial border awareness' };
      case 'cameras':
        return { title: 'CAMERAS', desc: 'Perimeter camera inventory & stream configurations' };
      case 'camera-detail':
        return { title: 'CAMERA DETAIL', desc: 'Single feed telemetry & track inspection' };
      case 'tracks':
        return { title: 'ACTIVE TRACKS', desc: 'Real-time ByteTrack target trajectories' };
      case 'incidents':
        return { title: 'INCIDENTS', desc: 'Active threats & incident response management' };
      case 'incident-detail':
        return { title: 'INCIDENT INVESTIGATION', desc: 'Explainable threat score & response dispatch' };
      case 'evidence':
        return { title: 'EVIDENCE', desc: 'Cryptographically sealed video evidence records' };
      case 'evidence-detail':
        return { title: 'EVIDENCE DETAIL', desc: 'SHA-256 hash verification & audit custody' };
      case 'camera-health':
        return { title: 'CAMERA HEALTH', desc: 'System health, FPS & stream quality telemetry' };
      case 'analytics':
        return { title: 'THREAT ANALYTICS', desc: 'Operational threat trends & response metrics' };
      case 'behaviour':
        return { title: 'BEHAVIOUR ANALYSIS', desc: 'Movement sequence detection & loitering analysis' };
      case 'routes':
        return { title: 'ROUTE ANALYSIS', desc: 'Probabilistic trajectory vector prediction' };
      case 'users':
        return { title: 'USERS & ROLES', desc: 'Authorized administrator accounts' };
      case 'audit':
        return { title: 'AUDIT LOGS', desc: 'Immutable operational action log' };
      case 'settings':
        return { title: 'SYSTEM SETTINGS', desc: 'Platform thresholds, RTSP feeds & rule configurations' };
      default:
        return { title: 'COMMAND CENTER', desc: 'Real-time operational overview' };
    }
  };

  const meta = getPageMeta();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F5F7FA]">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DemoBanner />
        <OfflineBanner />
        <TopHeader title={meta.title} description={meta.desc} />

        {/* Page Body View Container */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {children}
        </main>
      </div>

      {/* Modals & Toasts */}
      <BaseAlertModal
        isOpen={isBaseModalOpen}
        onClose={() => setIsBaseModalOpen(false)}
        incident={targetIncidentForModal}
        onConfirm={alertBase15}
      />

      <VerificationModal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        incident={targetIncidentForModal}
        onVerify={verifyIncident}
      />

      <ToastContainer />
    </div>
  );
};
