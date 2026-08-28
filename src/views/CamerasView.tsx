import React from 'react';
import { useApp } from '../context/AppContext';
import { Camera as CameraIcon, ArrowRight, CameraOff } from 'lucide-react';

export const CamerasView: React.FC = () => {
  const { cameras, setSelectedCameraId, setCurrentRoute } = useApp();

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Header Banner */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-5 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-[#172033] font-mono tracking-wide uppercase">
            CAMERAS
          </h2>
          <p className="text-xs text-[#667085] mt-0.5 font-medium">
            Perimeter camera inventory & stream configurations
          </p>
        </div>
        <div className="bg-[#EEF2F6] border border-[#D9E0E7] px-3 py-1.5 rounded-md text-xs font-mono text-[#245B8A] font-bold">
          {cameras.length} Monitored Streams
        </div>
      </div>

      {/* Empty State — shown when backend is not connected / returns no cameras */}
      {cameras.length === 0 && (
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-12 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 bg-[#EEF2F6] rounded-full">
            <CameraOff className="w-8 h-8 text-[#667085]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#172033]">
              No Cameras Detected
            </h3>
            <p className="text-xs text-[#667085] max-w-sm">
              Camera inventory will appear here once the backend API is connected
              and cameras are registered.
            </p>
          </div>
          <div className="bg-[#F5F7FA] border border-[#D9E0E7] rounded-md px-4 py-2 text-[11px] font-mono text-[#667085]">
            GET /api/cameras → awaiting response
          </div>
        </div>
      )}

      {/* Grid of Camera Cards */}
      {cameras.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cameras.map(cam => {
            const isLive = cam.status === 'ONLINE';

            return (
              <div
                key={cam.id}
                className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                {/* Card Top: Icon, ID & Availability Indicator */}
                <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#EEF2F6] rounded-md text-[#245B8A]">
                      <CameraIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-mono font-black text-base text-[#172033] leading-none">
                        {cam.id}
                      </h3>
                      <span className="text-xs text-[#667085] font-semibold block mt-1">
                        {cam.name}
                      </span>
                    </div>
                  </div>

                  {/* Stream Availability Indicator ONLY */}
                  <span
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-full border flex items-center gap-1.5 ${
                      isLive
                        ? 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30'
                        : cam.status === 'OFFLINE'
                          ? 'bg-[#C0393B]/10 text-[#C0393B] border-[#C0393B]/30'
                          : 'bg-[#C58A18]/10 text-[#C58A18] border-[#C58A18]/30'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isLive ? 'bg-[#2E7D5B] animate-pulse' : cam.status === 'OFFLINE' ? 'bg-[#C0393B]' : 'bg-[#C58A18]'
                      }`}
                    />
                    <span>{isLive ? 'LIVE' : cam.status === 'OFFLINE' ? 'OFFLINE' : 'DEGRADED'}</span>
                  </span>
                </div>

                {/* Card Middle: Zone Assignment */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] block">
                    ZONE ASSIGNMENT
                  </span>
                  <span className="text-xs font-bold text-[#172033] block bg-[#F5F7FA] border border-[#D9E0E7] p-2.5 rounded-md font-mono">
                    {cam.zone}
                  </span>
                </div>

                {/* Card Bottom: Primary Stream Action Button */}
                <button
                  onClick={() => {
                    setSelectedCameraId(cam.id);
                    setCurrentRoute('camera-detail');
                  }}
                  className="w-full py-2.5 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>INSPECT CAMERA STREAM</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
