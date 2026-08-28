import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin } from 'lucide-react';

interface LiveBorderMapProps {
  onSelectCamera?: (id: string) => void;
  onSelectIncident?: (id: string) => void;
  heightClass?: string;
}

export const LiveBorderMap: React.FC<LiveBorderMapProps> = ({
  onSelectCamera,
  onSelectIncident,
  heightClass = 'h-[360px]'
}) => {
  const { cameras, incidents, tracks, setSelectedCameraId, setSelectedIncidentId } = useApp();
  const [selectedPin, setSelectedPin] = useState<{ type: 'camera' | 'track' | 'incident' | 'base'; id: string } | null>(null);

  const handleCameraClick = (camId: string) => {
    setSelectedPin({ type: 'camera', id: camId });
    setSelectedCameraId(camId);
    if (onSelectCamera) onSelectCamera(camId);
  };

  const handleIncidentClick = (incId: string) => {
    setSelectedPin({ type: 'incident', id: incId });
    setSelectedIncidentId(incId);
    if (onSelectIncident) onSelectIncident(incId);
  };

  // Utility to convert latitude/longitude coordinates to SVG canvas points (1000 x 600)
  const mapCoordsToSvg = (lat: number, lng: number) => {
    // Base reference: lat 31.600..31.635, lng 74.850..74.910
    const x = Math.max(50, Math.min(950, ((lng - 74.850) / 0.060) * 900 + 50));
    const y = Math.max(50, Math.min(550, (1 - (lat - 31.600) / 0.035) * 500 + 50));
    return { x, y };
  };

  return (
    <div className={`relative w-full ${heightClass} bg-[#1E293B] rounded-lg overflow-hidden border border-[#D9E0E7] shadow-inner font-sans select-none`}>
      {/* Geospatial Map Canvas */}
      <svg className="w-full h-full absolute inset-0" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* Topographic Terrain Pattern */}
          <pattern id="topoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <circle cx="20" cy="20" r="1" fill="rgba(255,255,255,0.1)" />
          </pattern>
          {/* Red Zone Hatch */}
          <pattern id="redHatch" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(192, 57, 59, 0.3)" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Map Background Base Terrain */}
        <rect width="1000" height="600" fill="#1b2838" />
        {/* River / Natural Barrier */}
        <path d="M 700 0 Q 650 200 780 400 T 850 600" fill="none" stroke="#2563eb" strokeWidth="28" strokeOpacity="0.4" />
        <path d="M 700 0 Q 650 200 780 400 T 850 600" fill="none" stroke="#60a5fa" strokeWidth="6" strokeOpacity="0.7" />

        {/* Topo Grid Overlay */}
        <rect width="1000" height="600" fill="url(#topoGrid)" />

        {/* Monitored Zone B (Green Area) */}
        <polygon points="120,80 480,70 560,320 220,380" fill="rgba(46, 125, 91, 0.15)" stroke="#2E7D5B" strokeWidth="1.5" strokeDasharray="4 2" />
        <text x="140" y="105" fill="#4ade80" fontSize="11" fontWeight="bold" opacity="0.8">Monitored Zone A & B</text>

        {/* Restricted Zone A (Red Area) */}
        <polygon points="420,90 700,100 640,320 490,260" fill="url(#redHatch)" stroke="#C0393B" strokeWidth="2" />
        <polygon points="420,90 700,100 640,320 490,260" fill="rgba(192, 57, 59, 0.18)" />
        <text x="510" y="140" fill="#f87171" fontSize="12" fontWeight="bold">Restricted Zone A</text>

        {/* Buffer Zone C (Blue Area) */}
        <polygon points="680,240 920,220 950,540 680,480" fill="rgba(36, 91, 138, 0.15)" stroke="#245B8A" strokeWidth="1.5" strokeDasharray="6 3" />
        <text x="730" y="270" fill="#93c5fd" fontSize="11" fontWeight="bold">Buffer Zone C</text>

        {/* Border Zero-Line Demarcation */}
        <path d="M 100 200 L 400 180 L 620 230 L 900 150" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="8 4" />
        <text x="310" y="170" fill="#ef4444" fontSize="10" fontWeight="bold" letterSpacing="2">INTERNATIONAL BORDER ZERO LINE</text>

        {/* Base 15 Location Marker */}
        <g transform="translate(480, 420)" className="cursor-pointer" onClick={() => setSelectedPin({ type: 'base', id: 'BASE-15' })}>
          <circle r="22" fill="rgba(36, 91, 138, 0.25)" stroke="#245B8A" strokeWidth="1" />
          <circle r="14" fill="#245B8A" stroke="#ffffff" strokeWidth="2" />
          <text x="0" y="4" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">B15</text>
          <text x="0" y="26" fill="#93c5fd" fontSize="10" fontWeight="bold" textAnchor="middle">BASE 15 HQ</text>
        </g>

        {/* Dynamic Camera Pins rendered strictly from state array */}
        {cameras.map(cam => {
          const pt = cam.lat && cam.lng ? mapCoordsToSvg(cam.lat, cam.lng) : { x: 500, y: 300 };
          const isIncident = cam.status === 'OFFLINE' || cam.currentEvent?.toLowerCase().includes('entry');
          const color = isIncident ? '#C0393B' : cam.status === 'DEGRADED' ? '#C58A18' : '#2E7D5B';

          return (
            <g key={cam.id} transform={`translate(${pt.x}, ${pt.y})`} className="cursor-pointer" onClick={() => handleCameraClick(cam.id)}>
              {isIncident && <circle r="16" fill="rgba(192, 57, 59, 0.3)" className="animate-ping" />}
              <circle r="14" fill={color} stroke="#ffffff" strokeWidth="2" />
              <text x="0" y="4" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">{cam.id}</text>
            </g>
          );
        })}

        {/* Dynamic Active Track Pins rendered strictly from state array */}
        {tracks.map(trk => {
          const pt = trk.lat && trk.lng ? mapCoordsToSvg(trk.lat, trk.lng) : { x: 540, y: 210 };
          const color = trk.threatScore >= 75 ? '#C0393B' : trk.threatScore >= 40 ? '#C58A18' : '#2E7D5B';

          return (
            <g key={trk.id} transform={`translate(${pt.x}, ${pt.y})`} className="cursor-pointer" onClick={() => handleIncidentClick(trk.id)}>
              <rect x="-18" y="-12" width="36" height="24" rx="4" fill={color} stroke="#ffffff" strokeWidth="1.5" />
              <text x="0" y="4" fill="#ffffff" fontSize="10" fontWeight="bold" className="font-mono" textAnchor="middle">{trk.id}</text>
            </g>
          );
        })}
      </svg>

      {/* Map Header Controls overlay */}
      <div className="absolute top-3 left-3 bg-[#172033]/90 backdrop-blur-md border border-white/20 text-white rounded-md px-3 py-2 flex items-center gap-3 text-xs shadow-md">
        <span className="font-bold flex items-center gap-1.5 text-xs">
          <span className={`w-2 h-2 rounded-full ${cameras.length > 0 ? 'bg-[#2E7D5B]' : 'bg-[#C58A18]'}`} /> LIVE BORDER MAP
        </span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-300 font-mono">
          {cameras.length > 0 ? `${cameras.length} CAMERAS MONITORED` : 'AWAITING BACKEND CAMERA STREAMS'}
        </span>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 bg-[#172033]/90 backdrop-blur-md border border-white/20 text-white rounded-md p-3 text-[11px] space-y-1.5 shadow-md max-w-xs">
        <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400 mb-1">Map Legend</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D5B]" /> Online Cam
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C58A18]" /> Degraded
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C0393B]" /> Critical Incident
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#245B8A]" /> Base 15 HQ
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2 bg-[#C0393B]/40 border border-[#C0393B]" /> Restricted Zone
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2 bg-[#2E7D5B]/40 border border-[#2E7D5B]" /> Monitored Zone
          </div>
        </div>
      </div>

      {/* Scale controls overlay */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1">
        <div className="bg-[#172033]/90 border border-white/20 text-white rounded px-2 py-1 text-[10px] font-mono text-center">
          500 m
        </div>
      </div>
    </div>
  );
};
