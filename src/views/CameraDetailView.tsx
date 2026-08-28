import React from 'react';
import { useApp } from '../context/AppContext';
import { MVP_MOCK_CAMERAS, MVP_MOCK_TRACKS, MVP_MOCK_EVENT } from '../services/cameraMockData';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { ThreatScoreBadge } from '../components/common/ThreatScoreBadge';
import { ArrowLeft, Footprints, AlertTriangle, ArrowRight } from 'lucide-react';

export const CameraDetailView: React.FC = () => {
  const { selectedCameraId, cameras, aiOverlays, toggleAiOverlay, setCurrentRoute, setSelectedIncidentId } = useApp();

  // Prefer context cameras (API-backed) over mock data
  const ctxCam = cameras.find(c => c.id === selectedCameraId);
  const mockCam = MVP_MOCK_CAMERAS.find(c => c.id === selectedCameraId) || MVP_MOCK_CAMERAS[0];

  const camId = ctxCam?.id || mockCam.id;
  const camName = ctxCam?.name || mockCam.name;
  const camZone = ctxCam?.zone || mockCam.zone;
  const isLive = ctxCam ? ctxCam.status === 'ONLINE' : mockCam.streamStatus === 'LIVE';

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Top Header Bar */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentRoute('cameras')}
            className="p-2 text-[#667085] hover:text-[#172033] bg-[#F5F7FA] rounded border border-[#D9E0E7] transition-colors"
            title="Back to Cameras Inventory"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-black text-[#172033] font-mono leading-none">
                {camId}
              </h2>
              <span className="text-xs font-bold text-[#667085]">
                {camName}
              </span>
            </div>
            <p className="text-xs text-[#667085] font-semibold mt-0.5">
              {camZone}
            </p>
          </div>
        </div>

        {/* Stream Availability Indicator Badge */}
        <span
          className={`px-3 py-1 text-xs font-bold rounded-full border flex items-center gap-1.5 ${
            isLive
              ? 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30'
              : 'bg-[#C0393B]/10 text-[#C0393B] border-[#C0393B]/30'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isLive ? 'bg-[#2E7D5B] animate-pulse' : 'bg-[#C0393B]'
            }`}
          />
          <span>{isLive ? 'LIVE STREAM' : 'OFFLINE'}</span>
        </span>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Video Feed Stream + Overlay Controls (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                LIVE AI SURVEILLANCE FEED
              </h3>
              <span className="text-xs font-mono text-[#667085]">
                YOLO + ByteTrack AI Overlay Active
              </span>
            </div>

            {/* Video Canvas with hideTelemetry=true to exclude FPS & Quality values */}
            <LiveVideoCanvas
              cameraId={camId}
              cameraName={camName}
              aspectClass="aspect-video min-h-[420px]"
              isHighAlert={camId === 'C01'}
              hideTelemetry={true}
            />

            {/* MVP AI Overlays Control Toolbar (Trajectory removed) */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EEF2F6] p-3 rounded-md border border-[#D9E0E7] text-xs">
              <span className="font-bold text-[#172033] uppercase text-[11px]">
                AI Detection Overlays:
              </span>
              <div className="flex items-center gap-2 font-semibold">
                <button
                  onClick={() => toggleAiOverlay('boxes')}
                  className={`px-3 py-1 rounded text-[11px] font-bold transition-colors ${
                    aiOverlays.boxes ? 'bg-[#245B8A] text-white shadow-xs' : 'bg-white text-[#667085] border border-[#D9E0E7]'
                  }`}
                >
                  Detection Boxes
                </button>
                <button
                  onClick={() => toggleAiOverlay('trackIds')}
                  className={`px-3 py-1 rounded text-[11px] font-bold transition-colors ${
                    aiOverlays.trackIds ? 'bg-[#245B8A] text-white shadow-xs' : 'bg-white text-[#667085] border border-[#D9E0E7]'
                  }`}
                >
                  Track IDs
                </button>
                <button
                  onClick={() => toggleAiOverlay('zones')}
                  className={`px-3 py-1 rounded text-[11px] font-bold transition-colors ${
                    aiOverlays.zones ? 'bg-[#245B8A] text-white shadow-xs' : 'bg-white text-[#667085] border border-[#D9E0E7]'
                  }`}
                >
                  Zones
                </button>
                <button
                  onClick={() => toggleAiOverlay('direction')}
                  className={`px-3 py-1 rounded text-[11px] font-bold transition-colors ${
                    aiOverlays.direction ? 'bg-[#245B8A] text-white shadow-xs' : 'bg-white text-[#667085] border border-[#D9E0E7]'
                  }`}
                >
                  Direction
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Current Tracks & Event Detection (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Section 1: CURRENT TRACKS (ByteTrack Targets) */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-2">
              <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs flex items-center gap-2">
                <Footprints className="w-4 h-4 text-[#245B8A]" />
                CURRENT TRACKS
              </h3>
              <span className="font-mono text-xs font-bold text-[#245B8A]">
                {MVP_MOCK_TRACKS.length} Active
              </span>
            </div>

            <div className="space-y-2.5">
              {MVP_MOCK_TRACKS.map(trk => (
                <div key={trk.id} className="p-3 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-[#C0393B]">
                      {trk.id} ({trk.objectType})
                    </span>
                    <ThreatScoreBadge score={trk.threatScore} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#667085] pt-1 border-t border-[#EEF2F6]">
                    <div>
                      Vector: <strong className="text-[#172033]">{trk.direction}</strong>
                    </div>
                    <div className="text-right">
                      Duration: <strong className="text-[#172033]">{trk.durationSec} sec</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: CURRENT EVENT DETECTED */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#C0393B]" />
              CURRENT EVENT DETECTED
            </h3>

            <div className="p-3.5 bg-[#C0393B]/10 border border-[#C0393B]/30 rounded-md space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-sm text-[#C0393B]">
                  {MVP_MOCK_EVENT.title}
                </span>
                <span className="font-mono text-[10px] bg-[#C0393B] text-white px-2 py-0.5 rounded font-bold">
                  HIGH
                </span>
              </div>

              <div className="text-[11px] text-[#172033] space-y-0.5 pt-1 border-t border-[#C0393B]/20">
                <div>Triggered at: <strong className="font-mono">{MVP_MOCK_EVENT.timestamp}</strong></div>
                <div>Location: <strong>{MVP_MOCK_EVENT.location} — {MVP_MOCK_EVENT.zone}</strong></div>
              </div>

              <button
                onClick={() => {
                  setSelectedIncidentId('#1042');
                  setCurrentRoute('incident-detail');
                }}
                className="w-full py-1.5 bg-[#C0393B] hover:bg-[#a52e30] text-white text-xs font-bold rounded shadow-xs flex items-center justify-center gap-1 transition-colors mt-2"
              >
                <span>Investigate Incident</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
