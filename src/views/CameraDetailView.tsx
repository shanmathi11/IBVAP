import React from 'react';
import { useApp } from '../context/AppContext';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { Camera, Activity, Footprints, ShieldAlert, Cpu, Radio } from 'lucide-react';

export const CameraDetailView: React.FC = () => {
  const { selectedCameraId, cameras, tracks, aiOverlays, toggleAiOverlay } = useApp();

  const cam = cameras.find(c => c.id === selectedCameraId) || cameras[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Large Stream View (8 cols) */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-mono font-black text-base text-[#245B8A]">{cam.id}</span>
              <h3 className="font-bold text-sm text-[#172033]">{cam.name}</h3>
            </div>
            <StatusIndicator status={cam.status} label={cam.status} />
          </div>

          <LiveVideoCanvas
            cameraId={cam.id}
            cameraName={cam.name}
            fps={cam.fps}
            aspectClass="aspect-video min-h-[420px]"
            isHighAlert={cam.id === 'C01'}
          />

          {/* AI Overlay Control Toggles Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EEF2F6] p-3 rounded border border-[#D9E0E7] text-xs">
            <span className="font-bold text-[#172033] uppercase text-[11px]">AI Overlays:</span>
            <div className="flex items-center gap-2 font-semibold">
              <button
                onClick={() => toggleAiOverlay('boxes')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold ${aiOverlays.boxes ? 'bg-[#245B8A] text-white' : 'bg-white text-[#667085]'}`}
              >
                Detection Boxes
              </button>
              <button
                onClick={() => toggleAiOverlay('trackIds')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold ${aiOverlays.trackIds ? 'bg-[#245B8A] text-white' : 'bg-white text-[#667085]'}`}
              >
                Track IDs
              </button>
              <button
                onClick={() => toggleAiOverlay('zones')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold ${aiOverlays.zones ? 'bg-[#245B8A] text-white' : 'bg-white text-[#667085]'}`}
              >
                Zones
              </button>
              <button
                onClick={() => toggleAiOverlay('direction')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold ${aiOverlays.direction ? 'bg-[#245B8A] text-white' : 'bg-white text-[#667085]'}`}
              >
                Direction
              </button>
              <button
                onClick={() => toggleAiOverlay('trajectory')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold ${aiOverlays.trajectory ? 'bg-[#245B8A] text-white' : 'bg-white text-[#667085]'}`}
              >
                Trajectory
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side Telemetry & Active Tracks Panel matching Prompt #23 (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        {/* CAMERA STATUS Panel */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2">
            CAMERA TELEMETRY STATUS
          </h3>

          <div className="space-y-2 font-mono">
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">Status:</span>
              <span className="font-bold text-[#2E7D5B]">● Online</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">FPS:</span>
              <span className="font-semibold text-[#172033]">{cam.fps} fps</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">Latency:</span>
              <span className="font-semibold text-[#172033]">{cam.latencyMs} ms</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">Image Quality:</span>
              <span className="font-bold text-[#2E7D5B]">{cam.qualityPct}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">AI Pipeline:</span>
              <span className="font-bold text-[#2E7D5B]">Active (YOLO + ByteTrack)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]">
              <span className="text-[#667085]">IP Stream:</span>
              <span className="text-[#172033]">{cam.ipAddress}</span>
            </div>
          </div>
        </div>

        {/* Current Active Tracks */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs flex items-center justify-between border-b border-[#EEF2F6] pb-2">
            <span>CURRENT TRACKS</span>
            <span className="font-mono text-[#245B8A]">2 Active</span>
          </h3>

          <div className="space-y-2">
            {tracks.filter(t => t.cameraId === cam.id || cam.id === 'C01').slice(0, 2).map(trk => (
              <div key={trk.id} className="p-3 bg-[#F5F7FA] border border-[#D9E0E7] rounded space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-[#C0393B]">{trk.id} {trk.objectType}</span>
                  <span className="font-mono text-[11px] text-[#667085]">{trk.durationSec} sec</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#667085]">
                  <span>Vector: <strong className="text-[#172033]">{trk.direction}</strong></span>
                  <span>Threat: <strong className="text-[#C0393B]">{trk.threatScore} / 100</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current Events */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-2 text-xs">
          <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2">
            CURRENT EVENT DETECTED
          </h3>
          <div className="p-3 bg-[#C0393B]/10 border border-[#C0393B]/30 text-[#C0393B] font-bold rounded flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <div>
              <span className="block text-sm">Restricted Zone Entry</span>
              <span className="text-[11px] font-normal text-[#172033]">Triggered at 14:32:18 • Sector Alpha</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
