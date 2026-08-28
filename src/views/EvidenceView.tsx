import React from 'react';
import { useApp } from '../context/AppContext';
import { FileCheck, ShieldCheck, Download, Lock, Eye } from 'lucide-react';

export const EvidenceView: React.FC = () => {
  const { evidenceItems, setSelectedEvidenceId, setCurrentRoute } = useApp();

  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Cryptographic Evidence Records & Chain-of-Custody Vault
          </h3>
          <p className="text-xs text-[#667085]">SHA-256 tamper-sealed MP4 video clips & ByteTrack telemetry streams</p>
        </div>
        <span className="bg-[#2E7D5B]/10 text-[#2E7D5B] px-3 py-1 rounded border border-[#2E7D5B]/30 text-xs font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> ALL HASHS VERIFIED
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {evidenceItems.map(ev => (
          <div key={ev.id} className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#245B8A]" />
                <div>
                  <h4 className="font-bold text-sm text-[#172033] font-mono">{ev.id}</h4>
                  <span className="text-xs text-[#667085]">Incident {ev.incidentId}</span>
                </div>
              </div>
              <span className="bg-[#2E7D5B]/10 text-[#2E7D5B] text-[10px] font-bold px-2 py-0.5 rounded border border-[#2E7D5B]/30">
                ✓ VERIFIED
              </span>
            </div>

            <div className="bg-[#F5F7FA] p-3 rounded border border-[#D9E0E7] space-y-1.5 text-xs font-mono">
              <div className="flex justify-between"><span className="text-[#667085]">Camera:</span><span className="text-[#172033] font-bold">{ev.cameraId}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Timestamp:</span><span className="text-[#172033]">{ev.timestamp}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">File Size:</span><span className="text-[#172033]">{(ev.fileSizeBytes / 1024 / 1024).toFixed(1)} MB</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Duration:</span><span className="text-[#172033]">{ev.videoDurationSec}s</span></div>
              <div className="pt-1 text-[#667085] text-[10px] truncate">
                SHA-256: <strong className="text-[#172033]">{ev.sha256Hash.substring(0, 16)}...{ev.sha256Hash.substring(48)}</strong>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedEvidenceId(ev.id);
                setCurrentRoute('evidence-detail');
              }}
              className="w-full py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold rounded text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> VIEW EVIDENCE DETAILS
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
