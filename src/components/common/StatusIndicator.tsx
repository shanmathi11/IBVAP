import React from 'react';

interface StatusIndicatorProps {
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'ONLINE' | 'ACTIVE' | 'AWAITING' | string;
  label?: string;
  size?: 'sm' | 'md';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = 'md'
}) => {
  const norm = status.toUpperCase();

  let colorBg = 'bg-[#2E7D5B]';
  let badgeStyle = 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30';

  if (norm === 'DEGRADED' || norm === 'MONITORING' || norm === 'AWAITING') {
    colorBg = 'bg-[#C58A18]';
    badgeStyle = 'bg-[#C58A18]/10 text-[#C58A18] border-[#C58A18]/30';
  } else if (norm === 'OFFLINE' || norm === 'CRITICAL' || norm === 'HIGH' || norm === 'BASE ALERTED') {
    colorBg = 'bg-[#C0393B]';
    badgeStyle = 'bg-[#C0393B]/10 text-[#C0393B] border-[#C0393B]/30';
  } else if (norm === 'VERIFIED' || norm === 'RESOLVED' || norm === 'HEALTHY' || norm === 'ONLINE' || norm === 'ACTIVE') {
    colorBg = 'bg-[#2E7D5B]';
    badgeStyle = 'bg-[#2E7D5B]/10 text-[#2E7D5B] border-[#2E7D5B]/30';
  }

  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  if (label) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded border ${badgeStyle}`}>
        <span className={`rounded-full ${colorBg} ${dotSize}`} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`rounded-full ${colorBg} ${dotSize}`} />
      <span className="text-xs font-medium text-[#172033]">{status}</span>
    </span>
  );
};
