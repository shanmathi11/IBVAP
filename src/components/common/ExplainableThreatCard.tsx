import React from 'react';
import { ThreatFactor } from '../../types';
import { ShieldAlert, Info } from 'lucide-react';

interface ExplainableThreatCardProps {
  score: number;
  factors: ThreatFactor[];
}

export const ExplainableThreatCard: React.FC<ExplainableThreatCardProps> = ({ score, factors }) => {
  return (
    <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-3 mb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#C0393B]" />
          <div>
            <h4 className="text-sm font-bold text-[#172033]">Threat Score Explanation</h4>
            <p className="text-[11px] text-[#667085]">Explainable AI factor decomposition breakdown</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black font-mono text-[#C0393B]">{score}</span>
          <span className="text-xs text-[#667085] font-semibold"> / 100</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {factors.map((factor, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-[#F5F7FA] last:border-none">
            <div className="pr-2">
              <span className="font-semibold text-[#172033] block">{factor.label}</span>
              <span className="text-[11px] text-[#667085]">{factor.description}</span>
            </div>
            <div className="font-mono font-bold text-[#C0393B] bg-[#C0393B]/10 px-2 py-0.5 rounded text-xs whitespace-nowrap">
              +{factor.score}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 bg-[#EEF2F6] rounded p-2.5 flex items-start gap-2 text-[11px] text-[#667085]">
        <Info className="w-4 h-4 text-[#245B8A] shrink-0 mt-0.5" />
        <span>
          Score generated from observed movement, zone classification, behaviour sequence, loitering duration and contextual signals.
        </span>
      </div>
    </div>
  );
};
