import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { Eye, Settings, Filter, Grid, Maximize2 } from 'lucide-react';

export const LiveOperationsView: React.FC = () => {
  const { cameras, aiOverlays, toggleAiOverlay, setSelectedCameraId, setCurrentRoute } = useApp();
  const [gridSize, setGridSize] = useState<'2x2' | '3x2'>('2x2');

  const visibleCameras = gridSize === '2x2' ? cameras.slice(0, 4) : cameras.slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Top Controls Toolbar */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[#172033] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2E7D5B] animate-pulse" />
            OPERATIONAL CAMERA WALL
          </span>
          <span className="text-xs text-[#667085]">| 12 Channels Active</span>
        </div>

        {/* AI Overlays Toggle Toolbar matching Prompt #24 */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-[11px] text-[#667085] uppercase tracking-wider mr-1">AI OVERLAYS:</span>
          
          <button
            onClick={() => toggleAiOverlay('boxes')}
            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
              aiOverlays.boxes
                ? 'bg-[#245B8A] text-white border-[#245B8A]'
                : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0E7]'
            }`}
          >
            Bounding Boxes
          </button>

          <button
            onClick={() => toggleAiOverlay('trackIds')}
            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
              aiOverlays.trackIds
                ? 'bg-[#245B8A] text-white border-[#245B8A]'
                : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0E7]'
            }`}
          >
            Track IDs
          </button>

          <button
            onClick={() => toggleAiOverlay('zones')}
            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
              aiOverlays.zones
                ? 'bg-[#245B8A] text-white border-[#245B8A]'
                : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0E7]'
            }`}
          >
            Zones
          </button>

          <button
            onClick={() => toggleAiOverlay('direction')}
            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
              aiOverlays.direction
                ? 'bg-[#245B8A] text-white border-[#245B8A]'
                : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0E7]'
            }`}
          >
            Direction
          </button>

          <button
            onClick={() => toggleAiOverlay('trajectory')}
            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors ${
              aiOverlays.trajectory
                ? 'bg-[#245B8A] text-white border-[#245B8A]'
                : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0E7]'
            }`}
          >
            Trajectory
          </button>
        </div>

        {/* Grid Layout Switcher */}
        <div className="flex items-center gap-1 bg-[#EEF2F6] p-1 rounded border border-[#D9E0E7] text-xs font-bold">
          <button
            onClick={() => setGridSize('2x2')}
            className={`px-2 py-0.5 rounded ${gridSize === '2x2' ? 'bg-white shadow-xs text-[#172033]' : 'text-[#667085]'}`}
          >
            2 × 2
          </button>
          <button
            onClick={() => setGridSize('3x2')}
            className={`px-2 py-0.5 rounded ${gridSize === '3x2' ? 'bg-white shadow-xs text-[#172033]' : 'text-[#667085]'}`}
          >
            3 × 2
          </button>
        </div>
      </div>

      {/* Camera Grid Wall */}
      <div className={`grid gap-4 ${gridSize === '2x2' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
        {visibleCameras.map(cam => (
          <div key={cam.id} className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3 shadow-xs space-y-2">
            <LiveVideoCanvas
              cameraId={cam.id}
              cameraName={cam.name}
              fps={cam.fps}
              aspectClass="aspect-video"
              isHighAlert={cam.id === 'C01'}
              onMaximize={() => {
                setSelectedCameraId(cam.id);
                setCurrentRoute('camera-detail');
              }}
            />

            <div className="flex items-center justify-between text-xs pt-1 border-t border-[#EEF2F6]">
              <div className="flex items-center gap-2 font-mono">
                <span className="font-bold text-[#172033]">{cam.id}</span>
                <span className="text-[#667085] truncate max-w-[140px]">{cam.zone}</span>
              </div>
              <button
                onClick={() => {
                  setSelectedCameraId(cam.id);
                  setCurrentRoute('camera-detail');
                }}
                className="text-[11px] font-semibold text-[#245B8A] hover:underline"
              >
                Inspect Telemetry →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
