import React from 'react';
import { useApp } from '../context/AppContext';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { Camera, Activity, Wifi, Eye, Video } from 'lucide-react';

export const CamerasView: React.FC = () => {
  const { cameras, setSelectedCameraId, setCurrentRoute } = useApp();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Border Camera Inventory & Streams
          </h3>
          <p className="text-xs text-[#667085]">12 / 12 Operational RTSP Feeds monitored by YOLO + ByteTrack</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-[#2E7D5B] bg-[#2E7D5B]/10 px-2.5 py-1 rounded border border-[#2E7D5B]/30">11 Healthy</span>
          <span className="text-[#C58A18] bg-[#C58A18]/10 px-2.5 py-1 rounded border border-[#C58A18]/30">1 Degraded</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cameras.map(cam => (
          <div key={cam.id} className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#EEF2F6] rounded text-[#245B8A]">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#172033] font-mono">{cam.id}</h4>
                  <span className="text-xs text-[#667085]">{cam.sector}</span>
                </div>
              </div>
              <StatusIndicator status={cam.status} label={cam.status} />
            </div>

            <div className="bg-[#F5F7FA] p-3 rounded border border-[#D9E0E7] space-y-1.5 text-xs font-mono">
              <div className="flex justify-between"><span className="text-[#667085]">Zone:</span><span className="text-[#172033] font-semibold">{cam.zone}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">FPS:</span><span className="text-[#172033]">{cam.fps} fps</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Latency:</span><span className="text-[#172033]">{cam.latencyMs} ms</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Quality:</span><span className="text-[#2E7D5B] font-bold">{cam.qualityPct}%</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">IP Address:</span><span className="text-[#172033]">{cam.ipAddress}</span></div>
            </div>

            <button
              onClick={() => {
                setSelectedCameraId(cam.id);
                setCurrentRoute('camera-detail');
              }}
              className="w-full py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold rounded text-xs transition-colors"
            >
              Inspect Camera Stream →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
