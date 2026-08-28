import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const { isOfflineMode, toggleOfflineMode, queuedEventsCount } = useApp();

  if (!isOfflineMode) return null;

  return (
    <div className="bg-[#C58A18]/15 border-b border-[#C58A18]/40 px-6 py-2 flex items-center justify-between text-xs text-[#C58A18] font-semibold">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-[#C58A18] shrink-0" />
        <span>
          ⚠ LIMITED CONNECTIVITY — Edge systems are continuing local processing. Last synchronization: 14:31:54 (Queued events: {queuedEventsCount})
        </span>
      </div>
      <button
        onClick={toggleOfflineMode}
        className="px-2.5 py-1 bg-[#C58A18] text-white rounded text-[11px] font-bold hover:bg-[#a67414] flex items-center gap-1 transition-colors"
      >
        <RefreshCw className="w-3 h-3" /> Re-sync Edge Events
      </button>
    </div>
  );
};
