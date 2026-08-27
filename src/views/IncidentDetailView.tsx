import React from 'react';
import { useApp } from '../context/AppContext';
import { ExplainableThreatCard } from '../components/common/ExplainableThreatCard';
import { ResponseWorkflowTimeline } from '../components/common/ResponseWorkflowTimeline';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { ShieldAlert, Send, CheckCircle2, ArrowLeft } from 'lucide-react';

export const IncidentDetailView: React.FC = () => {
  const {
    selectedIncidentId,
    incidents,
    setIsBaseModalOpen,
    setIsVerifyModalOpen,
    setTargetIncidentForModal,
    setCurrentRoute
  } = useApp();

  const incident = incidents.find(i => i.id === selectedIncidentId) || (incidents.length > 0 ? incidents[0] : null);

  if (!incident) {
    return (
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-8 shadow-sm text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#2E7D5B] mx-auto" />
        <h3 className="text-sm font-bold text-[#172033]">NO INCIDENT RECORD SELECTED</h3>
        <p className="text-xs text-[#667085]">
          Awaiting real-time incident triggers from the AI detection pipeline and backend API.
        </p>
        <button
          onClick={() => setCurrentRoute('incidents')}
          className="px-4 py-2 bg-[#245B8A] text-white font-bold text-xs rounded-md"
        >
          Return to Incident Log
        </button>
      </div>
    );
  }

  const handleOpenBaseModal = () => {
    setTargetIncidentForModal(incident);
    setIsBaseModalOpen(true);
  };

  const handleOpenVerifyModal = () => {
    setTargetIncidentForModal(incident);
    setIsVerifyModalOpen(true);
  };

  const timelineEvents = [
    { time: '14:31:42', label: 'Approach pattern detected towards perimeter' },
    { time: '14:31:58', label: 'Movement velocity slowed near outer fence line' },
    { time: '14:32:07', label: 'Stationary loitering threshold exceeded (14s)' },
    { time: '14:32:18', label: 'Restricted Zone A outer perimeter crossed' },
    { time: '14:32:18', label: 'Threat score calculated: 78 / 100 (HIGH)' },
    { time: '14:32:20', label: 'Administrator notified on Command Center console' },
    { time: incident.baseAlertTimestamp || '14:33:04', label: incident.baseAlerted ? 'Base 15 Alert sent to quick response team' : 'Awaiting Base dispatch' },
    { time: incident.verificationTimestamp || '14:34:12', label: incident.verifiedBy ? `Incident verified by ${incident.verifiedBy}` : 'Awaiting administrator verification' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentRoute('incidents')}
            className="p-2 text-[#667085] hover:text-[#172033] bg-[#F5F7FA] rounded border border-[#D9E0E7]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-[#172033] font-mono">INCIDENT {incident.id}</h2>
              <span className="bg-[#C0393B] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                {incident.threatLevel} PRIORITY
              </span>
            </div>
            <p className="text-xs text-[#667085] font-semibold">{incident.title} • {incident.location}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <StatusIndicator status={incident.status} label={incident.status} />
          <button
            onClick={handleOpenBaseModal}
            className="px-4 py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Alert Base 15
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Video Stream & Timeline (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Stream / Evidence Playback */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
              EVIDENCE FEED — CAMERA {incident.cameraId}
            </h3>
            <LiveVideoCanvas
              cameraId={incident.cameraId}
              cameraName={incident.cameraName}
              fps={24}
              aspectClass="aspect-video min-h-[380px]"
              isHighAlert={true}
            />
          </div>

          {/* Incident Timeline matching Prompt #21 */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider border-b border-[#EEF2F6] pb-2">
              INCIDENT EVENT CHRONOLOGY TIMELINE
            </h3>
            <div className="space-y-2.5">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-[11px] font-bold text-[#245B8A] bg-[#245B8A]/10 px-2 py-0.5 rounded shrink-0">
                    {evt.time}
                  </span>
                  <span className="text-[#172033] font-medium">{evt.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Explainable AI Threat Breakdown & Response Workflow (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Summary Metadata */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-2 text-xs">
            <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2">
              INCIDENT SUMMARY METADATA
            </h3>
            <div className="space-y-1.5">
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Camera ID:</span><span className="font-mono font-bold text-[#172033]">{incident.cameraId}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Track ID:</span><span className="font-mono font-bold text-[#C0393B]">{incident.trackId}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Timestamp:</span><span className="font-mono text-[#172033]">{incident.timestamp}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Location Sector:</span><span className="font-semibold text-[#172033]">{incident.location}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Detection Confidence:</span><span className="font-bold text-[#2E7D5B]">{incident.confidencePct}%</span></div>
            </div>
          </div>

          {/* Explainable Threat Score Breakdown matching Prompt #20 */}
          {incident.threatFactors && (
            <ExplainableThreatCard score={incident.threatScore} factors={incident.threatFactors} />
          )}

          {/* Response Workflow Timeline */}
          <ResponseWorkflowTimeline incident={incident} />

          {/* Operator Action Buttons */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
              ADMINISTRATOR HUMAN-IN-THE-LOOP VERIFICATION
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleOpenVerifyModal}
                className="py-2.5 bg-[#2E7D5B] hover:bg-[#236348] text-white font-bold text-xs rounded-md shadow-xs flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify Incident
              </button>
              <button
                onClick={handleOpenBaseModal}
                className="py-2.5 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-xs flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Alert Base 15
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
