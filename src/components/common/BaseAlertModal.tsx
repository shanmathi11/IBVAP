import React from 'react';
import { Incident } from '../../types';
import { ShieldAlert, Send, X } from 'lucide-react';

interface BaseAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: Incident | null;
  onConfirm: (incidentId: string) => void;
}

export const BaseAlertModal: React.FC<BaseAlertModalProps> = ({
  isOpen,
  onClose,
  incident,
  onConfirm
}) => {
  if (!isOpen || !incident) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="bg-[#245B8A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-base tracking-wide">ALERT BASE 15</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm font-semibold text-[#172033]">
            Send Incident <span className="font-mono text-[#245B8A] font-bold">{incident.id}</span> to Base 15?
          </p>

          <div className="bg-[#F5F7FA] border border-[#D9E0E7] rounded-md p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#667085]">Location:</span>
              <span className="font-medium text-[#172033]">{incident.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Camera:</span>
              <span className="font-mono font-medium text-[#172033]">{incident.cameraId} ({incident.cameraName})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Incident:</span>
              <span className="font-medium text-[#172033]">{incident.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Threat Level:</span>
              <span className="font-mono font-bold text-[#C0393B]">{incident.threatLevel} — {incident.threatScore}/100</span>
            </div>
          </div>

          <div className="bg-[#EEF2F6] border-l-4 border-[#245B8A] p-3 text-xs">
            <span className="font-bold text-[#172033] block mb-0.5">Recommended Action:</span>
            <span className="text-[#667085]">Check location and verify activity immediately with quick response team.</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-[#F5F7FA] border-t border-[#D9E0E7] px-5 py-3 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#667085] hover:text-[#172033] bg-white border border-[#D9E0E7] rounded-md hover:bg-[#EEF2F6] transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={() => {
              onConfirm(incident.id);
              onClose();
            }}
            className="px-4 py-2 text-xs font-bold text-white bg-[#245B8A] hover:bg-[#1d4970] rounded-md shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            SEND ALERT TO BASE 15
          </button>
        </div>
      </div>
    </div>
  );
};
