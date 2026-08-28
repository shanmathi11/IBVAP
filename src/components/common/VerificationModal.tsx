import React, { useState } from 'react';
import { Incident } from '../../types';
import { CheckCircle2, AlertTriangle, HelpCircle, X } from 'lucide-react';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: Incident | null;
  onVerify: (incidentId: string, status: 'VERIFIED' | 'FALSE POSITIVE' | 'NEEDS FURTHER REVIEW', notes?: string) => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  incident,
  onVerify
}) => {
  const [selectedType, setSelectedType] = useState<'VERIFIED' | 'FALSE POSITIVE' | 'NEEDS FURTHER REVIEW'>('VERIFIED');
  const [notes, setNotes] = useState('');

  if (!isOpen || !incident) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-[#172033] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">VERIFY INCIDENT</h3>
            <p className="text-xs text-slate-300 font-mono">{incident.id} — {incident.title}</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-[#667085]">
            Confirm that this event has been reviewed and select the verification outcome:
          </p>

          <div className="space-y-2">
            <button
              onClick={() => setSelectedType('VERIFIED')}
              className={`w-full p-3 rounded-md border text-left flex items-start gap-3 transition-colors ${
                selectedType === 'VERIFIED'
                  ? 'border-[#2E7D5B] bg-[#2E7D5B]/5 ring-1 ring-[#2E7D5B]'
                  : 'border-[#D9E0E7] hover:bg-[#F5F7FA]'
              }`}
            >
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${selectedType === 'VERIFIED' ? 'text-[#2E7D5B]' : 'text-slate-400'}`} />
              <div>
                <span className="font-bold text-xs text-[#172033] block">VERIFIED THREAT</span>
                <span className="text-[11px] text-[#667085]">Confirmed genuine security incident requiring operational response.</span>
              </div>
            </button>

            <button
              onClick={() => setSelectedType('FALSE POSITIVE')}
              className={`w-full p-3 rounded-md border text-left flex items-start gap-3 transition-colors ${
                selectedType === 'FALSE POSITIVE'
                  ? 'border-[#C0393B] bg-[#C0393B]/5 ring-1 ring-[#C0393B]'
                  : 'border-[#D9E0E7] hover:bg-[#F5F7FA]'
              }`}
            >
              <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${selectedType === 'FALSE POSITIVE' ? 'text-[#C0393B]' : 'text-slate-400'}`} />
              <div>
                <span className="font-bold text-xs text-[#172033] block">FALSE POSITIVE</span>
                <span className="text-[11px] text-[#667085]">Non-threatening event (wildlife, authorized patrol, thermal glitch).</span>
              </div>
            </button>

            <button
              onClick={() => setSelectedType('NEEDS FURTHER REVIEW')}
              className={`w-full p-3 rounded-md border text-left flex items-start gap-3 transition-colors ${
                selectedType === 'NEEDS FURTHER REVIEW'
                  ? 'border-[#C58A18] bg-[#C58A18]/5 ring-1 ring-[#C58A18]'
                  : 'border-[#D9E0E7] hover:bg-[#F5F7FA]'
              }`}
            >
              <HelpCircle className={`w-5 h-5 shrink-0 mt-0.5 ${selectedType === 'NEEDS FURTHER REVIEW' ? 'text-[#C58A18]' : 'text-slate-400'}`} />
              <div>
                <span className="font-bold text-xs text-[#172033] block">NEEDS FURTHER REVIEW</span>
                <span className="text-[11px] text-[#667085]">Escalate to senior supervisor or maintain continuous feed monitoring.</span>
              </div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172033] mb-1">
              Operator Verification Notes {selectedType === 'FALSE POSITIVE' && <span className="text-[#C0393B]">*</span>}:
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Provide context or justification for audit record..."
              className="w-full text-xs p-2.5 border border-[#D9E0E7] rounded-md focus:outline-none focus:border-[#245B8A]"
              rows={3}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="bg-[#F5F7FA] border-t border-[#D9E0E7] px-5 py-3 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#667085] bg-white border border-[#D9E0E7] rounded-md hover:bg-[#EEF2F6]"
          >
            CANCEL
          </button>
          <button
            onClick={() => {
              onVerify(incident.id, selectedType, notes);
              onClose();
            }}
            className="px-4 py-1.5 text-xs font-bold text-white bg-[#172033] hover:bg-slate-800 rounded-md shadow-sm"
          >
            CONFIRM VERIFICATION
          </button>
        </div>
      </div>
    </div>
  );
};
