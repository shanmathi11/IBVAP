import React from 'react';
import { ThreatLevel } from '../../types';

interface ThreatScoreBadgeProps {
  score: number;
  level?: ThreatLevel;
  showBreakdownLabel?: boolean;
}

export const ThreatScoreBadge: React.FC<ThreatScoreBadgeProps> = ({
  score,
  level,
  showBreakdownLabel = false
}) => {
  let badgeLevel: ThreatLevel = level || 'LOW';
  if (!level) {
    if (score >= 75) badgeLevel = 'HIGH';
    else if (score >= 40) badgeLevel = 'MEDIUM';
    else badgeLevel = 'LOW';
  }

  const styles = {
    HIGH: 'bg-[#C0393B]/10 text-[#C0393B] border-[#C0393B]/30',
    CRITICAL: 'bg-[#C0393B]/15 text-[#C0393B] border-[#C0393B]',
    MEDIUM: 'bg-[#C58A18]/10 text-[#C58A18] border-[#C58A18]/30',
    LOW: 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30'
  }[badgeLevel];

  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className={`px-2.5 py-1 text-xs font-semibold rounded border ${styles} flex items-center gap-1`}
      >
        <span className="font-mono font-bold text-sm">{score}</span>
        <span className="text-[10px] uppercase tracking-wide font-bold opacity-90">
          / 100 ({badgeLevel})
        </span>
      </span>
      {showBreakdownLabel && (
        <span className="text-[11px] text-[#667085]">
          Explainable AI Score
        </span>
      )}
    </div>
  );
};
