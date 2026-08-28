import React from 'react';
import { MOCK_BEHAVIOURS } from '../services/mockData';
import { GitBranch, ChevronRight, AlertCircle, ShieldAlert } from 'lucide-react';

export const BehaviourAnalysisView: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            AI Behaviour Sequence Detection & Pattern Analysis
          </h3>
          <p className="text-xs text-[#667085]">Sequential trajectory classification by ByteTrack neural network engine</p>
        </div>
        <span className="bg-[#245B8A]/10 text-[#245B8A] px-3 py-1 rounded border border-[#245B8A]/20 text-xs font-bold font-mono">
          3 Active Sequences
        </span>
      </div>

      <div className="space-y-4">
        {MOCK_BEHAVIOURS.map((item, idx) => (
          <div key={idx} className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-sm text-[#C0393B]">{item.trackId}</span>
                <span className="text-xs font-bold text-[#172033]">{item.objectType}</span>
                <span className="text-xs text-[#667085]">Camera {item.cameraId}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#C0393B]">{item.riskCategory}</span>
                <span className="bg-[#C0393B] text-white px-2 py-0.5 rounded text-xs font-mono font-bold">
                  Score: {item.threatContribution}
                </span>
              </div>
            </div>

            {/* Sequence Chips */}
            <div className="bg-[#F5F7FA] p-4 rounded border border-[#D9E0E7]">
              <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block mb-2">
                OBSERVED MOVEMENT SEQUENCE:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto">
                {item.sequence.map((step, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className={`px-3 py-1.5 rounded-md font-bold text-xs ${
                      step === 'ZONE ENTRY'
                        ? 'bg-[#C0393B] text-white'
                        : step === 'LOITER'
                        ? 'bg-[#C58A18] text-white'
                        : 'bg-[#FFFFFF] border border-[#D9E0E7] text-[#172033]'
                    }`}>
                      {step}
                    </div>
                    {sIdx < item.sequence.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-[#667085] shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
