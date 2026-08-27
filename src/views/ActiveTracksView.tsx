import React from 'react';
import { useApp } from '../context/AppContext';
import { ThreatScoreBadge } from '../components/common/ThreatScoreBadge';
import { Footprints, Eye, ArrowUpRight } from 'lucide-react';

export const ActiveTracksView: React.FC = () => {
  const { tracks, setSelectedCameraId, setCurrentRoute } = useApp();

  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Active ByteTrack Targets & Trajectories
          </h3>
          <p className="text-xs text-[#667085]">Real-time target identification across border sectors</p>
        </div>
        <span className="bg-[#245B8A]/10 text-[#245B8A] px-3 py-1 rounded border border-[#245B8A]/20 text-xs font-mono font-bold">
          {tracks.length} Active Tracks
        </span>
      </div>

      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F7FA] border-b border-[#D9E0E7] text-[#667085] text-[11px]">
                <th className="py-3 px-4 font-bold">Track ID</th>
                <th className="py-3 px-4 font-bold">Object</th>
                <th className="py-3 px-4 font-bold">Camera</th>
                <th className="py-3 px-4 font-bold">Zone</th>
                <th className="py-3 px-4 font-bold">Direction</th>
                <th className="py-3 px-4 font-bold">Duration</th>
                <th className="py-3 px-4 font-bold">Threat Score</th>
                <th className="py-3 px-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {tracks.map(trk => (
                <tr key={trk.id} className="hover:bg-[#EEF2F6]/60 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#C0393B] text-sm">{trk.id}</td>
                  <td className="py-3 px-4 font-semibold text-[#172033]">{trk.objectType}</td>
                  <td className="py-3 px-4 font-mono text-[#245B8A] font-semibold">{trk.cameraId} ({trk.cameraName})</td>
                  <td className="py-3 px-4 text-[#172033] font-medium">{trk.zone}</td>
                  <td className="py-3 px-4 font-mono text-[#172033]">{trk.direction}</td>
                  <td className="py-3 px-4 font-mono text-[#667085]">{trk.durationSec} sec</td>
                  <td className="py-3 px-4">
                    <ThreatScoreBadge score={trk.threatScore} level={trk.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        setSelectedCameraId(trk.cameraId);
                        setCurrentRoute('camera-detail');
                      }}
                      className="px-3 py-1 bg-[#EEF2F6] hover:bg-[#D9E0E7] text-[#172033] rounded text-[11px] font-bold flex items-center gap-1"
                    >
                      Inspect Feed <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
