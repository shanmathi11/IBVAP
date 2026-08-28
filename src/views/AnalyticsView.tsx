import React from 'react';
import { BarChart3, TrendingUp, ShieldCheck, Clock, Camera, AlertCircle } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">TOTAL EVENTS</span>
          <div className="text-xl font-black text-[#172033] font-mono mt-0.5">142</div>
          <span className="text-[11px] text-[#245B8A]">Past 24 Hours</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">HIGH THREAT EVENTS</span>
          <div className="text-xl font-black text-[#C0393B] font-mono mt-0.5">08</div>
          <span className="text-[11px] text-[#C0393B]">5.6% Rate</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">VERIFIED INCIDENTS</span>
          <div className="text-xl font-black text-[#2E7D5B] font-mono mt-0.5">14</div>
          <span className="text-[11px] text-[#2E7D5B]">Human Confirmed</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">FALSE POSITIVES</span>
          <div className="text-xl font-black text-[#667085] font-mono mt-0.5">03</div>
          <span className="text-[11px] text-[#667085]">2.1% Noise Rate</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">AVG RESPONSE TIME</span>
          <div className="text-xl font-black text-[#245B8A] font-mono mt-0.5">46 sec</div>
          <span className="text-[11px] text-[#2E7D5B]">12s Faster vs Target</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-3.5 shadow-xs">
          <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">CAMERA AVAILABILITY</span>
          <div className="text-xl font-black text-[#2E7D5B] font-mono mt-0.5">99.8%</div>
          <span className="text-[11px] text-[#2E7D5B]">11 / 12 Full Stream</span>
        </div>
      </div>

      {/* Operational Analytics Visualizers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Events Over Time */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
            THREAT DETECTIONS OVER TIME (PAST 24 HOURS)
          </h3>
          <div className="h-48 flex items-end justify-between gap-2 pt-6 px-2 border-b border-[#EEF2F6]">
            {[12, 18, 8, 5, 24, 38, 52, 78, 42, 28, 14, 22].map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[9px] font-mono text-[#667085] opacity-0 group-hover:opacity-100">{val}</span>
                <div
                  style={{ height: `${(val / 80) * 100}%` }}
                  className={`w-full rounded-t transition-all ${
                    val > 50 ? 'bg-[#C0393B]' : val > 30 ? 'bg-[#C58A18]' : 'bg-[#245B8A]'
                  }`}
                />
                <span className="text-[9px] font-mono text-[#667085]">{idx * 2}h</span>
              </div>
            ))}
          </div>
        </div>

        {/* Incidents by Zone Breakdown */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
            INCIDENTS BY SECTOR & ZONE
          </h3>
          <div className="space-y-3 pt-2 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Sector Alpha (Zone A - Restricted)</span>
                <span className="font-mono text-[#C0393B]">42 Incidents (48%)</span>
              </div>
              <div className="w-full bg-[#EEF2F6] h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#C0393B] h-full w-[48%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Sector Charlie (Zone B - Monitored)</span>
                <span className="font-mono text-[#C58A18]">26 Incidents (30%)</span>
              </div>
              <div className="w-full bg-[#EEF2F6] h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#C58A18] h-full w-[30%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Sector Echo (Zone C - Monitored)</span>
                <span className="font-mono text-[#245B8A]">19 Incidents (22%)</span>
              </div>
              <div className="w-full bg-[#EEF2F6] h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#245B8A] h-full w-[22%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
