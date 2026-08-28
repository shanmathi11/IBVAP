import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Maximize2 } from 'lucide-react';

interface LiveVideoCanvasProps {
  cameraId?: string;
  cameraName?: string;
  fps?: number;
  showOverlayControls?: boolean;
  aspectClass?: string;
  isHighAlert?: boolean;
  hideTelemetry?: boolean;
  onMaximize?: () => void;
}

export const LiveVideoCanvas: React.FC<LiveVideoCanvasProps> = ({
  cameraId = 'C01',
  cameraName = 'Sector Alpha - Ridge Line',
  fps = 24,
  showOverlayControls = false,
  aspectClass = 'aspect-video',
  isHighAlert = true,
  hideTelemetry = false,
  onMaximize
}) => {
  const { aiOverlays } = useApp();
  const [posX, setPosX] = useState(38); // %
  const [posY, setPosY] = useState(42); // %

  // Simulate smooth AI tracking movement
  useEffect(() => {
    const interval = setInterval(() => {
      setPosX(prev => {
        const next = prev + (Math.random() * 1.6 - 0.7);
        return next < 25 ? 25 : next > 65 ? 65 : next;
      });
      setPosY(prev => {
        const next = prev + (Math.random() * 1.2 - 0.5);
        return next < 30 ? 30 : next > 60 ? 60 : next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative w-full ${aspectClass} bg-[#0F172A] rounded-lg overflow-hidden border border-[#D9E0E7] shadow-inner select-none font-sans`}>
      {/* CCTV Background Imagery (Simulated surveillance environment) */}
      <svg className="w-full h-full absolute inset-0" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="60%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Sky & Distant Horizon */}
        <rect width="640" height="180" fill="url(#skyGrad)" />
        {/* Distant Hills / Ridge */}
        <path d="M 0 160 Q 140 120 280 150 T 560 130 T 640 160 L 640 180 L 0 180 Z" fill="#64748b" />

        {/* Ground Dirt & Road */}
        <rect y="180" width="640" height="180" fill="url(#groundGrad)" />
        <path d="M 0 360 L 260 180 L 340 180 L 640 360 Z" fill="#334155" opacity="0.6" />

        {/* Security Perimeter Chain-Link Fence */}
        <g stroke="rgba(255,255,255,0.25)" strokeWidth="1">
          {/* Fence Posts */}
          <line x1="40" y1="140" x2="40" y2="300" strokeWidth="4" stroke="#475569" />
          <line x1="160" y1="140" x2="160" y2="300" strokeWidth="4" stroke="#475569" />
          <line x1="280" y1="140" x2="280" y2="300" strokeWidth="4" stroke="#475569" />
          <line x1="400" y1="140" x2="400" y2="300" strokeWidth="4" stroke="#475569" />
          <line x1="520" y1="140" x2="520" y2="300" strokeWidth="4" stroke="#475569" />

          {/* Horizontal Cable Wires */}
          <line x1="0" y1="160" x2="640" y2="160" strokeWidth="2" stroke="#64748b" />
          <line x1="0" y1="210" x2="640" y2="210" strokeWidth="2" stroke="#64748b" />
          <line x1="0" y1="260" x2="640" y2="260" strokeWidth="2" stroke="#64748b" />

          {/* Barb Wire Top Coils */}
          <path d="M 0 140 Q 20 125 40 140 T 80 140 T 120 140 T 160 140 T 200 140 T 240 140 T 280 140 T 320 140 T 360 140 T 400 140 T 440 140 T 480 140 T 520 140 T 560 140 T 600 140 T 640 140" fill="none" stroke="#94a3b8" strokeWidth="2" />
        </g>

        {/* Restricted Zone Polygon Overlay (If enabled) */}
        {aiOverlays.zones && (
          <g>
            <polygon points="120,200 520,200 600,340 40,340" fill="rgba(192, 57, 59, 0.12)" stroke="#C0393B" strokeWidth="1.5" strokeDasharray="6 3" />
            <text x="140" y="220" fill="#f87171" fontSize="10" fontWeight="bold">RESTRICTED ZONE A</text>
          </g>
        )}

        {/* Movement Trajectory Vector (If enabled) */}
        {aiOverlays.trajectory && (
          <path d={`M ${posX * 6.4 - 40} ${posY * 3.6 + 40} Q ${posX * 6.4 - 20} ${posY * 3.6} ${posX * 6.4} ${posY * 3.6}`} fill="none" stroke="#f87171" strokeWidth="2" strokeDasharray="3 3" />
        )}

        {/* Dynamic AI Tracked Object Silhouette & Bounding Box */}
        {aiOverlays.boxes && (
          <g transform={`translate(${posX * 6.4}, ${posY * 3.6})`}>
            {/* Person Silhouette Graphic */}
            <g fill="#1e293b" stroke="#ffffff" strokeWidth="1" opacity="0.9">
              <circle cx="0" cy="-45" r="8" />
              <path d="M -10 -35 L 10 -35 L 8 -10 L 12 30 L 4 30 L 2 0 L -2 0 L -4 30 L -12 30 L -8 -10 Z" />
            </g>

            {/* Bounding Box Frame */}
            <rect
              x="-24"
              y="-60"
              width="48"
              height="96"
              fill="rgba(192, 57, 59, 0.15)"
              stroke="#C0393B"
              strokeWidth="2"
              className={isHighAlert ? 'animate-pulse' : ''}
            />

            {/* Bounding Box Corner Brackets */}
            <path d="M -24 -48 L -24 -60 L -12 -60" fill="none" stroke="#ffffff" strokeWidth="2" />
            <path d="M 12 -60 L 24 -60 L 24 -48" fill="none" stroke="#ffffff" strokeWidth="2" />
            <path d="M -24 24 L -24 36 L -12 36" fill="none" stroke="#ffffff" strokeWidth="2" />
            <path d="M 12 36 L 24 36 L 24 24" fill="none" stroke="#ffffff" strokeWidth="2" />

            {/* Track ID & Confidence Label */}
            {aiOverlays.trackIds && (
              <g transform="translate(-24, -68)">
                <rect x="0" y="0" width="86" height="16" rx="2" fill="#C0393B" />
                <text x="4" y="11" fill="#ffffff" fontSize="9" fontWeight="bold">
                  Person #101 | 93%
                </text>
              </g>
            )}

            {/* Direction Vector Indicator */}
            {aiOverlays.direction && (
              <g transform="translate(26, -30)">
                <circle r="8" fill="#172033" stroke="#ffffff" strokeWidth="1" />
                <text x="0" y="3" fill="#60a5fa" fontSize="8" fontWeight="bold" textAnchor="middle">NE</text>
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Top Video Header Overlay */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-[#172033]/90 backdrop-blur-xs px-2.5 py-1 rounded text-white text-xs border border-white/10 shadow-sm">
          <span className="font-bold font-mono text-[#93c5fd]">{cameraId}</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-200 truncate max-w-[140px] font-medium">{cameraName}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="bg-[#2E7D5B] text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
          </span>
          {onMaximize && (
            <button
              onClick={onMaximize}
              className="bg-[#172033]/80 hover:bg-[#172033] text-white p-1 rounded border border-white/20 pointer-events-auto transition-colors"
              title="Fullscreen / Single Camera View"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Telemetry/Timestamp Overlay */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
        {!hideTelemetry ? (
          <div className="bg-[#172033]/80 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 border border-white/10 flex items-center gap-3">
            <span>Tracks: <strong className="text-white">2</strong></span>
            <span>FPS: <strong className="text-white">{fps}</strong></span>
            <span>Quality: <strong className="text-emerald-400">92%</strong></span>
          </div>
        ) : (
          <div className="bg-[#172033]/80 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 border border-white/10 flex items-center gap-3">
            <span>Active Tracks: <strong className="text-white">2</strong></span>
          </div>
        )}
        <div className="text-[10px] text-slate-400 font-mono bg-black/60 px-2 py-0.5 rounded">
          {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
