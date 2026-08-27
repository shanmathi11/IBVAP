import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';

import { LoginView } from './views/LoginView';
import { CommandCenterView } from './views/CommandCenterView';
import { LiveOperationsView } from './views/LiveOperationsView';
import { BorderMapView } from './views/BorderMapView';
import { CamerasView } from './views/CamerasView';
import { CameraDetailView } from './views/CameraDetailView';
import { ActiveTracksView } from './views/ActiveTracksView';
import { IncidentsView } from './views/IncidentsView';
import { IncidentDetailView } from './views/IncidentDetailView';
import { EvidenceView } from './views/EvidenceView';
import { EvidenceDetailView } from './views/EvidenceDetailView';
import { CameraHealthView } from './views/CameraHealthView';
import { AnalyticsView } from './views/AnalyticsView';
import { BehaviourAnalysisView } from './views/BehaviourAnalysisView';
import { RouteAnalysisView } from './views/RouteAnalysisView';
import { UserManagementView } from './views/UserManagementView';
import { AuditLogView } from './views/AuditLogView';
import { SettingsView } from './views/SettingsView';

const MainContent: React.FC = () => {
  const { isAuthenticated, currentRoute } = useApp();

  if (!isAuthenticated || currentRoute === 'login') {
    return <LoginView />;
  }

  const renderRouteView = () => {
    switch (currentRoute) {
      case 'command-center':
        return <CommandCenterView />;
      case 'live-operations':
        return <LiveOperationsView />;
      case 'map':
        return <BorderMapView />;
      case 'cameras':
        return <CamerasView />;
      case 'camera-detail':
        return <CameraDetailView />;
      case 'tracks':
        return <ActiveTracksView />;
      case 'incidents':
        return <IncidentsView />;
      case 'incident-detail':
        return <IncidentDetailView />;
      case 'evidence':
        return <EvidenceView />;
      case 'evidence-detail':
        return <EvidenceDetailView />;
      case 'camera-health':
        return <CameraHealthView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'behaviour':
        return <BehaviourAnalysisView />;
      case 'routes':
        return <RouteAnalysisView />;
      case 'users':
        return <UserManagementView />;
      case 'audit':
        return <AuditLogView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <CommandCenterView />;
    }
  };

  return <AppShell>{renderRouteView()}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
