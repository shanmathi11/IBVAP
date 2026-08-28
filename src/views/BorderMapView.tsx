import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LiveBorderMap } from '../components/map/LiveBorderMap';
import { ThreatScoreBadge } from '../components/common/ThreatScoreBadge';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { Filter, MapPin, Camera, ShieldAlert, Send } from 'lucide-react';

export const BorderMapView: React.FC = () => {
  const { cameras, tracks, setSelectedIncidentId, setCurrentRoute, setIsBaseModalOpen, setTargetIncidentForModal, incidents } = useApp();
  const [filterSector, setFilterSector] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const selectedTrack = tracks[0]; // Track #101
  const targetInc = incidents.find(i => i.id === '#1042') || incidents[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Filter & Controls Panel (3 cols) */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-[#EEF2F6] pb-3">
            <Filter className="w-4 h-4 text-[#245B8A]" />
            <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
              Map Filters & Layers
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#667085] uppercase mb-1">
                SECTOR LOCATION
              </label>
              <select
                value={filterSector}
                onChange={e => setFilterSector(e.target.value)}
                className="w-full text-xs p-2 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md font-semibold"
              >
                <option value="ALL">All Sectors (Alpha - Foxtrot)</option>
                <option value="Alpha">Sector Alpha</option>
                <option value="Bravo">Sector Bravo</option>
                <option value="Charlie">Sector Charlie</option>
                <option value="Delta">Sector Delta</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#667085] uppercase mb-1">
                CAMERA STATUS
              </label>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="w-full text-xs p-2 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md font-semibold"
              >
                <option value="ALL">All Cameras (12 / 12)</option>
                <option value="ONLINE">Online (11)</option>
                <option value="DEGRADED">Degraded (1)</option>
                <option value="INCIDENT">Active Incident (1)</option>
              </select>
            </div>
          </div>

          {/* Quick Camera Jump List */}
          <div className="border-t border-[#EEF2F6] pt-3">
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block mb-2">
              PERIMETER CAMERAS
            </span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {cameras.map(cam => (
                <div
                  key={cam.id}
                  className="flex items-center justify-between p-2 bg-[#F5F7FA] hover:bg-[#EEF2F6] rounded text-xs cursor-pointer"
                >
                  <span className="font-mono font-bold text-[#172033]">{cam.id}</span>
                  <span className="text-[#667085] truncate max-w-[110px]">{cam.sector}</span>
                  <StatusIndicator status={cam.status} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Track Inspection Card matching Prompt #25 */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-2">
            <span className="font-bold text-[#172033] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#C0393B]" /> TRACK {selectedTrack.id}
            </span>
            <ThreatScoreBadge score={selectedTrack.threatScore} level={selectedTrack.status} />
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-[#667085]">Target:</span><span className="font-semibold text-[#172033]">{selectedTrack.objectType}</span></div>
            <div className="flex justify-between"><span className="text-[#667085]">Camera:</span><span className="font-mono font-semibold text-[#172033]">{selectedTrack.cameraId}</span></div>
            <div className="flex justify-between"><span className="text-[#667085]">Direction:</span><span className="font-semibold text-[#172033]">{selectedTrack.direction}</span></div>
            <div className="flex justify-between"><span className="text-[#667085]">Current Zone:</span><span className="font-semibold text-[#C0393B]">{selectedTrack.zone}</span></div>
            <div className="flex justify-between"><span className="text-[#667085]">Duration:</span><span className="font-semibold text-[#172033]">{selectedTrack.durationSec} sec</span></div>
          </div>

          <button
            onClick={() => {
              setTargetIncidentForModal(targetInc);
              setIsBaseModalOpen(true);
            }}
            className="w-full py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold rounded text-xs flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" /> Dispatch Base 15 to Coordinates
          </button>
        </div>
      </div>

      {/* Main Full Operational Map (9 cols) */}
      <div className="lg:col-span-9 bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D5B] animate-pulse" />
            FULL GEOSPATIAL BORDER OPERATIONS MAP
          </h3>
          <span className="text-xs text-[#667085] font-mono">31.6235° N, 74.8790° E</span>
        </div>

        <div className="flex-1 min-h-[580px]">
          <LiveBorderMap heightClass="h-full min-h-[580px]" />
        </div>
      </div>
    </div>
  );
};
