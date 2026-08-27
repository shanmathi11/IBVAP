import React from 'react';
import { MOCK_ROUTES } from '../services/mockData';
import { Navigation, Info, ArrowRight, HelpCircle } from 'lucide-react';

export const RouteAnalysisView: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Probabilistic Route & Trajectory Prediction
          </h3>
          <p className="text-xs text-[#667085]">AI trajectory forecasting based on vector momentum and terrain constraints</p>
        </div>
        <div className="bg-[#EEF2F6] border border-[#D9E0E7] p-2 rounded text-xs flex items-center gap-2 text-[#667085]">
          <Info className="w-4 h-4 text-[#245B8A]" />
          <span>Probabilistic prediction — not a certainty.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_ROUTES.map((route, idx) => (
          <div key={idx} className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#EEF2F6] pb-2">
              <span className="font-mono font-bold text-sm text-[#C0393B]">TRACK {route.trackId}</span>
              <span className="text-xs text-[#667085] font-mono">Vector: {route.direction}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-[#667085]">Current Camera:</span><span className="font-semibold text-[#172033]">{route.currentCamera}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Current Zone:</span><span className="font-semibold text-[#172033]">{route.currentZone}</span></div>
            </div>

            {/* Prediction Boxes */}
            <div className="space-y-2 pt-2 border-t border-[#EEF2F6]">
              <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">
                LIKELY NEXT TARGET ZONE:
              </span>
              <div className="p-3 bg-[#245B8A]/10 border border-[#245B8A]/30 rounded flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-[#245B8A] block">{route.likelyNextZone}</span>
                  <span className="text-[11px] text-[#667085]">Primary Projected Route Vector</span>
                </div>
                <span className="font-mono font-black text-lg text-[#245B8A]">{route.probabilityPct}%</span>
              </div>

              <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block pt-1">
                ALTERNATIVE ROUTE:
              </span>
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E0E7] rounded flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-[#172033] block">{route.alternativeZone}</span>
                  <span className="text-[11px] text-[#667085]">Secondary Deviation Route</span>
                </div>
                <span className="font-mono font-bold text-sm text-[#667085]">{route.alternativeProbabilityPct}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
