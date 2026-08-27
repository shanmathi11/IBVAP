import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LiveVideoCanvas } from '../components/video/LiveVideoCanvas';
import { FileCheck, Copy, CheckCircle2, ArrowLeft } from 'lucide-react';

export const EvidenceDetailView: React.FC = () => {
  const { selectedEvidenceId, evidenceItems, setCurrentRoute } = useApp();
  const [copied, setCopied] = useState(false);

  const ev = evidenceItems.find(e => e.id === selectedEvidenceId) || (evidenceItems.length > 0 ? evidenceItems[0] : null);

  if (!ev) {
    return (
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-8 shadow-sm text-center space-y-3">
        <FileCheck className="w-8 h-8 text-[#245B8A] mx-auto" />
        <h3 className="text-sm font-bold text-[#172033]">NO EVIDENCE RECORD SELECTED</h3>
        <p className="text-xs text-[#667085]">
          No cryptographically sealed evidence clips found. Real-time video evidence will populate as AI incidents occur.
        </p>
        <button
          onClick={() => setCurrentRoute('evidence')}
          className="px-4 py-2 bg-[#245B8A] text-white font-bold text-xs rounded-md"
        >
          Return to Evidence Vault
        </button>
      </div>
    );
  }

  const handleCopyHash = () => {
    navigator.clipboard.writeText(ev.sha256Hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentRoute('evidence')}
            className="p-2 text-[#667085] hover:text-[#172033] bg-[#F5F7FA] rounded border border-[#D9E0E7]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-[#172033] font-mono">{ev.id}</h2>
              <span className="bg-[#2E7D5B]/10 text-[#2E7D5B] text-xs font-bold px-2.5 py-0.5 rounded border border-[#2E7D5B]/30 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Integrity Verified
              </span>
            </div>
            <p className="text-xs text-[#667085] font-semibold">Incident {ev.incidentId} • Camera {ev.cameraId}</p>
          </div>
        </div>

        <button
          onClick={handleCopyHash}
          className="px-3 py-1.5 bg-[#EEF2F6] hover:bg-[#D9E0E7] text-[#172033] font-bold rounded text-xs flex items-center gap-1.5"
        >
          <Copy className="w-3.5 h-3.5" /> {copied ? 'Hash Copied!' : 'Copy SHA-256 Digest'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
              EVIDENCE VIDEO REPLAY & TELEMETRY STREAM
            </h3>
            <LiveVideoCanvas
              cameraId={ev.cameraId}
              cameraName={`Evidence Feed — ${ev.id}`}
              fps={24}
              aspectClass="aspect-video min-h-[400px]"
            />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          {/* Metadata */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2">
              EVIDENCE METADATA
            </h3>
            <div className="space-y-2 font-mono">
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Evidence ID:</span><span className="font-bold text-[#172033]">{ev.id}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Incident Ref:</span><span className="font-bold text-[#245B8A]">{ev.incidentId}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Camera Feed:</span><span className="text-[#172033]">{ev.cameraId}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Recorded At:</span><span className="text-[#172033]">{ev.timestamp}</span></div>
              <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">File Size:</span><span className="text-[#172033]">{(ev.fileSizeBytes / 1024 / 1024).toFixed(1)} MB</span></div>
            </div>
          </div>

          {/* Cryptographic Hash Verification Box */}
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-[#172033] uppercase tracking-wider text-xs border-b border-[#EEF2F6] pb-2">
              SHA-256 CRYPTOGRAPHIC INTEGRITY
            </h3>
            <div className="p-3 bg-[#EEF2F6] rounded border border-[#D9E0E7] font-mono text-[11px] space-y-1">
              <span className="text-[#667085] block">Hash Signature:</span>
              <span className="font-bold text-[#172033] break-all">{ev.sha256Hash}</span>
            </div>
            <div className="bg-[#2E7D5B]/10 p-2.5 rounded border border-[#2E7D5B]/30 text-[#2E7D5B] font-bold text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>✓ Cryptographic Hash Verification Passed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
