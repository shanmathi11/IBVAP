import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { LiveBorderMap } from '../components/map/LiveBorderMap';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { ResponseWorkflowTimeline } from '../components/common/ResponseWorkflowTimeline';
import {
  Camera,
  ShieldAlert,
  Bell,
  AlertTriangle,
  Send,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const CommandCenterView: React.FC = () => {
  const {
    incidents,
    alerts,
    cameras,
    selectedIncidentId,
    setSelectedIncidentId,
    setIsBaseModalOpen,
    setIsVerifyModalOpen,
    setTargetIncidentForModal,
    setCurrentRoute,
    setSelectedCameraId
  } = useApp();

  const [activeTab, setActiveTab] = useState<'DETAILS' | 'EVIDENCE'>('DETAILS');

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId) || (incidents.length > 0 ? incidents[0] : null);

  const handleOpenBaseModal = (inc: NonNullable<typeof selectedIncident>) => {
    setTargetIncidentForModal(inc);
    setIsBaseModalOpen(true);
  };

  const handleOpenVerifyModal = (inc: NonNullable<typeof selectedIncident>) => {
    setTargetIncidentForModal(inc);
    setIsVerifyModalOpen(true);
  };

  const activeIncidentsCount = incidents.filter(i => i.status !== 'RESOLVED' && i.status !== 'FALSE POSITIVE').length;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: CAMERAS */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
              CAMERAS
            </span>
            <div className="text-2xl font-black text-[#172033] font-mono mt-0.5">{cameras.length}</div>
            <span className="text-xs font-semibold text-[#2E7D5B]">{cameras.filter(c => c.status === 'ONLINE').length} Online</span>
          </div>
          <div className="p-3 bg-[#EEF2F6] rounded-lg text-[#245B8A]">
            <Camera className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 2: ACTIVE INCIDENTS */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
              ACTIVE INCIDENTS
            </span>
            <div className="text-2xl font-black text-[#172033] font-mono mt-0.5">{String(activeIncidentsCount).padStart(2, '0')}</div>
            <span className={`text-xs font-semibold ${activeIncidentsCount > 0 ? 'text-[#C0393B]' : 'text-[#2E7D5B]'}`}>
              {activeIncidentsCount > 0 ? `${activeIncidentsCount} Priority Event` : 'Monitored Zones Clear'}
            </span>
          </div>
          <div className={`p-3 rounded-lg ${activeIncidentsCount > 0 ? 'bg-[#C0393B]/10 text-[#C0393B]' : 'bg-[#2E7D5B]/10 text-[#2E7D5B]'}`}>
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 3: ACTIVE ALERTS */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
              ACTIVE ALERTS
            </span>
            <div className="text-2xl font-black text-[#172033] font-mono mt-0.5">{String(alerts.length).padStart(2, '0')}</div>
            <span className={`text-xs font-semibold ${alerts.length > 0 ? 'text-[#C58A18]' : 'text-[#2E7D5B]'}`}>
              {alerts.length > 0 ? `${alerts.filter(a => !a.read).length} Awaiting Verification` : 'No Active Alerts'}
            </span>
          </div>
          <div className={`p-3 rounded-lg ${alerts.length > 0 ? 'bg-[#C58A18]/10 text-[#C58A18]' : 'bg-[#2E7D5B]/10 text-[#2E7D5B]'}`}>
            <Bell className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 4: THREAT LEVEL */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
              THREAT LEVEL
            </span>
            <div className={`text-lg font-black font-mono mt-0.5 uppercase tracking-wide ${activeIncidentsCount > 0 ? 'text-[#C0393B]' : 'text-[#2E7D5B]'}`}>
              {activeIncidentsCount > 0 ? 'ELEVATED' : 'NORMAL'}
            </div>
            <span className={`text-xs font-semibold ${activeIncidentsCount > 0 ? 'text-[#C0393B]' : 'text-[#2E7D5B]'}`}>
              {activeIncidentsCount > 0 ? 'Active Security Events' : 'Perimeter Secure'}
            </span>
          </div>
          <div className={`p-3 rounded-lg ${activeIncidentsCount > 0 ? 'bg-[#C0393B]/10 text-[#C0393B]' : 'bg-[#2E7D5B]/10 text-[#2E7D5B]'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Map + Camera Grid + Recent Incidents (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Live Border Map Card */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2E7D5B] animate-pulse" />
                LIVE BORDER MAP
              </h3>
              <button
                onClick={() => setCurrentRoute('map')}
                className="text-xs font-semibold text-[#245B8A] hover:underline"
              >
                Expand Operational Map →
              </button>
            </div>
            <LiveBorderMap
              heightClass="h-[360px]"
              onSelectCamera={id => setSelectedCameraId(id)}
              onSelectIncident={id => setSelectedIncidentId(id)}
            />
          </div>

          {/* Live Camera Preview Row */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                LIVE CAMERA PREVIEW
              </h3>
              <button
                onClick={() => setCurrentRoute('live-operations')}
                className="text-xs font-semibold text-[#245B8A] hover:underline"
              >
                View All Cameras
              </button>
            </div>

            {cameras.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {cameras.slice(0, 4).map(cam => (
                  <div key={cam.id} className="space-y-1">
                    <LiveVideoCanvas
                      cameraId={cam.id}
                      cameraName={cam.sector}
                      fps={cam.fps}
                      aspectClass="aspect-video"
                      isHighAlert={cam.id === 'C01'}
                      onMaximize={() => {
                        setSelectedCameraId(cam.id);
                        setCurrentRoute('camera-detail');
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#F5F7FA] border border-[#D9E0E7] rounded-lg p-8 text-center space-y-2">
                <Camera className="w-8 h-8 text-[#667085] mx-auto" />
                <p className="text-xs font-bold text-[#172033]">Awaiting RTSP Camera Feed Connections</p>
                <p className="text-[11px] text-[#667085]">Connect cameras or AI engine backend to display live stream feeds.</p>
              </div>
            )}
          </div>

          {/* Recent Incidents Table */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                RECENT INCIDENTS
              </h3>
              <button
                onClick={() => setCurrentRoute('incidents')}
                className="text-xs font-semibold text-[#245B8A] hover:underline"
              >
                View All Incidents
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[#667085] text-[11px]">
                    <th className="py-2 px-3 font-bold">ID</th>
                    <th className="py-2 px-3 font-bold">Time</th>
                    <th className="py-2 px-3 font-bold">Camera</th>
                    <th className="py-2 px-3 font-bold">Location</th>
                    <th className="py-2 px-3 font-bold">Event</th>
                    <th className="py-2 px-3 font-bold">Threat</th>
                    <th className="py-2 px-3 font-bold">Status</th>
                    <th className="py-2 px-3 font-bold">Verified By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F7FA]">
                  {incidents.length > 0 ? (
                    incidents.map(inc => (
                      <tr
                        key={inc.id}
                        onClick={() => setSelectedIncidentId(inc.id)}
                        className={`cursor-pointer hover:bg-[#EEF2F6]/60 transition-colors ${
                          selectedIncidentId === inc.id ? 'bg-[#245B8A]/5 font-medium' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-[#245B8A]">{inc.id}</td>
                        <td className="py-2.5 px-3 font-mono text-[#667085]">{inc.timeAgo}</td>
                        <td className="py-2.5 px-3 font-mono text-[#172033]">{inc.cameraId}</td>
                        <td className="py-2.5 px-3 text-[#172033]">{inc.location}</td>
                        <td className="py-2.5 px-3 text-[#172033] font-semibold">{inc.title}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#C0393B]">{inc.threatScore}</td>
                        <td className="py-2.5 px-3">
                          <StatusIndicator status={inc.status} label={inc.status} size="sm" />
                        </td>
                        <td className="py-2.5 px-3 text-[#667085] font-medium">{inc.verifiedBy || '—'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-xs text-[#667085]">
                        <ShieldCheck className="w-5 h-5 text-[#2E7D5B] inline-block mb-1 mr-2" />
                        No active incidents recorded. All monitored border zones are clear.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Alerts + Incident Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Alerts Panel */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                ACTIVE ALERTS
              </h3>
              <button
                onClick={() => setCurrentRoute('incidents')}
                className="text-xs text-[#245B8A] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {alerts.length > 0 ? (
                alerts.map(alert => {
                  const isHigh = alert.priority === 'HIGH' || alert.priority === 'CRITICAL';
                  return (
                    <div
                      key={alert.id}
                      className={`p-3.5 rounded-lg border text-xs space-y-2 transition-all ${
                        isHigh
                          ? 'bg-[#C0393B]/5 border-[#C0393B]/40 ring-1 ring-[#C0393B]/30'
                          : 'bg-[#F5F7FA] border-[#D9E0E7]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-bold font-mono text-[10px] uppercase px-1.5 py-0.5 rounded ${
                          isHigh ? 'bg-[#C0393B] text-white' : 'bg-[#C58A18] text-white'
                        }`}>
                          {alert.priority}
                        </span>
                        <span className="font-mono text-[#667085] text-[11px]">{alert.timestamp}</span>
                      </div>

                      <div className="font-bold text-sm text-[#172033]">{alert.title}</div>

                      <div className="flex items-center justify-between text-[11px] text-[#667085] font-mono">
                        <span>Camera: {alert.cameraId}</span>
                        <span>Track: {alert.trackId}</span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono font-bold text-xs text-[#C0393B]">
                          Threat Score: {alert.threatScore}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedIncidentId(alert.id);
                            setCurrentRoute('incident-detail');
                          }}
                          className="px-2.5 py-1 bg-white border border-[#D9E0E7] rounded text-[11px] font-bold text-[#172033] hover:bg-[#EEF2F6]"
                        >
                          View Incident
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 bg-[#F5F7FA] border border-[#D9E0E7] rounded-lg text-center space-y-1">
                  <ShieldCheck className="w-5 h-5 text-[#2E7D5B] mx-auto" />
                  <p className="text-xs font-bold text-[#172033]">No Active Alerts</p>
                  <p className="text-[11px] text-[#667085]">Monitored perimeter sectors are clear.</p>
                </div>
              )}
            </div>
          </div>

          {/* Incident Response Panel */}
          {selectedIncident ? (
            <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3">
                <div>
                  <span className="text-[10px] font-bold text-[#C0393B] uppercase tracking-wider block">
                    {selectedIncident.threatLevel} PRIORITY
                  </span>
                  <h3 className="text-base font-black text-[#172033] font-mono">
                    INCIDENT {selectedIncident.id}
                  </h3>
                  <p className="text-xs text-[#667085] font-medium">{selectedIncident.title}</p>
                  <p className="text-[11px] text-[#667085] font-mono mt-0.5">
                    Camera {selectedIncident.cameraId} • Track: {selectedIncident.trackId}
                  </p>
                </div>
                <StatusIndicator status={selectedIncident.status} label={selectedIncident.status} />
              </div>

              {/* Details / Evidence Tabs */}
              <div className="flex border-b border-[#D9E0E7] text-xs font-bold">
                <button
                  onClick={() => setActiveTab('DETAILS')}
                  className={`px-4 py-2 border-b-2 transition-colors ${
                    activeTab === 'DETAILS'
                      ? 'border-[#245B8A] text-[#245B8A]'
                      : 'border-transparent text-[#667085] hover:text-[#172033]'
                  }`}
                >
                  DETAILS
                </button>
                <button
                  onClick={() => setActiveTab('EVIDENCE')}
                  className={`px-4 py-2 border-b-2 transition-colors ${
                    activeTab === 'EVIDENCE'
                      ? 'border-[#245B8A] text-[#245B8A]'
                      : 'border-transparent text-[#667085] hover:text-[#172033]'
                  }`}
                >
                  EVIDENCE
                </button>
              </div>

              {activeTab === 'DETAILS' ? (
                <div className="space-y-4 text-xs">
                  {/* Information Grid */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Location</span>
                      <span className="font-semibold text-[#172033]">{selectedIncident.location}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Direction</span>
                      <span className="font-semibold text-[#172033]">{selectedIncident.direction}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Detected Object</span>
                      <span className="font-semibold text-[#172033]">{selectedIncident.objectType}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Duration</span>
                      <span className="font-semibold text-[#172033]">{selectedIncident.durationSec} seconds</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Threat Score</span>
                      <span className="font-mono font-bold text-[#C0393B]">
                        {selectedIncident.threatScore} / 100
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#667085]">Confidence</span>
                      <span className="font-semibold text-[#2E7D5B]">{selectedIncident.confidencePct}%</span>
                    </div>
                  </div>

                  {/* Behaviour Sequence chips */}
                  <div>
                    <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block mb-2">
                      Behaviour Sequence
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                      {selectedIncident.behaviourSequence?.map((step, idx) => (
                        <React.Fragment key={idx}>
                          <span className={`px-2 py-1 rounded font-semibold whitespace-nowrap ${
                            step.toLowerCase().includes('zone')
                              ? 'bg-[#C0393B]/10 text-[#C0393B] border border-[#C0393B]/30'
                              : 'bg-[#EEF2F6] text-[#172033]'
                          }`}>
                            {step}
                          </span>
                          {idx < selectedIncident.behaviourSequence.length - 1 && (
                            <ChevronRight className="w-3.5 h-3.5 text-[#667085] shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Response Workflow Timeline */}
                  <ResponseWorkflowTimeline incident={selectedIncident} />

                  {/* Primary Action Button: Alert Base 15 */}
                  <div className="space-y-2 pt-2 border-t border-[#EEF2F6]">
                    <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
                      REQUEST BASE RESPONSE
                    </span>
                    <p className="text-[11px] text-[#667085]">
                      Send this incident to Base 15 for location verification and field response.
                    </p>
                    <button
                      onClick={() => handleOpenBaseModal(selectedIncident)}
                      className="w-full py-2.5 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <Send className="w-4 h-4" /> Alert Base 15 to Check Location
                    </button>
                  </div>

                  {/* Verification Actions */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
                      VERIFICATION
                    </span>
                    <p className="text-[11px] text-[#667085]">Confirm the status of this incident.</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleOpenVerifyModal(selectedIncident)}
                        className="py-2 bg-[#2E7D5B]/10 text-[#2E7D5B] hover:bg-[#2E7D5B]/20 border border-[#2E7D5B]/30 font-bold text-xs rounded flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </button>
                      <button
                        onClick={() => handleOpenVerifyModal(selectedIncident)}
                        className="py-2 bg-[#C0393B]/10 text-[#C0393B] hover:bg-[#C0393B]/20 border border-[#C0393B]/30 font-bold text-xs rounded flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> False Positive
                      </button>
                      <button
                        onClick={() => handleOpenVerifyModal(selectedIncident)}
                        className="py-2 bg-[#C58A18]/10 text-[#C58A18] hover:bg-[#C58A18]/20 border border-[#C58A18]/30 font-bold text-xs rounded flex items-center justify-center gap-1"
                      >
                        <HelpCircle className="w-3.5 h-3.5" /> Needs Review
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-[#EEF2F6] rounded border border-[#D9E0E7] font-mono text-[11px] space-y-1">
                    <div className="text-[#667085]">SHA-256 Digest:</div>
                    <div className="font-bold text-[#172033] break-all">
                      {selectedIncident.evidenceHash || 'Pending hash seal'}
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-[#667085]">
                    <span>File Size: {selectedIncident.evidenceSizeMb || 0} MB</span>
                    <span className="text-[#2E7D5B] font-bold">✓ INTEGRITY VERIFIED</span>
                  </div>
                  <button
                    onClick={() => setCurrentRoute('evidence')}
                    className="w-full py-2 bg-[#172033] text-white font-bold rounded text-xs"
                  >
                    Open Evidence Hub
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-6 shadow-sm text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#2E7D5B] mx-auto" />
              <h4 className="text-xs font-bold text-[#172033]">NO ACTIVE INCIDENT SELECTED</h4>
              <p className="text-[11px] text-[#667085]">
                All monitored border zones are currently clear. Real-time detections will populate here automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
