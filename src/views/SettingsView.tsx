import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Save, Camera, Shield, Bell, Cpu, Info } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { addToast } = useApp();
  const [threatThreshold, setThreatThreshold] = useState(70);
  const [loiteringSec, setLoiteringSec] = useState(15);
  const [autoAlertBase, setAutoAlertBase] = useState(false);

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'SETTINGS SAVED',
      message: 'System parameters updated across all edge processing nodes.',
      timestamp: new Date().toLocaleTimeString()
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            System Operational Settings & AI Rules
          </h3>
          <p className="text-xs text-[#667085]">Threat scoring weights, RTSP parameters, and dispatch thresholds</p>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Configuration
        </button>
      </div>

      <div className="space-y-6">
        {/* Threat Rules Section */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-[#EEF2F6] pb-3">
            <Shield className="w-5 h-5 text-[#245B8A]" />
            <h4 className="font-bold text-sm text-[#172033]">Threat Scoring Engine Configuration</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#172033] mb-1">
                High Threat Trigger Score (Current: {threatThreshold})
              </label>
              <input
                type="range"
                min="50"
                max="90"
                value={threatThreshold}
                onChange={e => setThreatThreshold(Number(e.target.value))}
                className="w-full text-[#245B8A]"
              />
              <span className="text-[11px] text-[#667085]">Events exceeding this score generate Critical Alerts on Command Center console.</span>
            </div>

            <div>
              <label className="block font-bold text-[#172033] mb-1">
                Loitering Duration Threshold (Seconds: {loiteringSec}s)
              </label>
              <input
                type="range"
                min="5"
                max="60"
                value={loiteringSec}
                onChange={e => setLoiteringSec(Number(e.target.value))}
                className="w-full text-[#245B8A]"
              />
              <span className="text-[11px] text-[#667085]">Stationary target duration before loitering detection triggers.</span>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-[#EEF2F6] pb-3">
            <Bell className="w-5 h-5 text-[#245B8A]" />
            <h4 className="font-bold text-sm text-[#172033]">Field Base Dispatch Webhook & Alerts</h4>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoAlertBase}
                onChange={e => setAutoAlertBase(e.target.checked)}
                className="rounded border-[#D9E0E7] text-[#245B8A]"
              />
              <div>
                <span className="font-bold text-[#172033] block">Automatic Base 15 Dispatch on Critical Restricted Zone Entry</span>
                <span className="text-[11px] text-[#667085]">Automatically trigger Base 15 alert when threat score exceeds 85.</span>
              </div>
            </label>
          </div>
        </div>

        {/* System Metadata */}
        <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-5 shadow-sm space-y-3 text-xs">
          <div className="flex items-center gap-2 border-b border-[#EEF2F6] pb-3">
            <Info className="w-5 h-5 text-[#245B8A]" />
            <h4 className="font-bold text-sm text-[#172033]">Platform System Information</h4>
          </div>

          <div className="space-y-2 font-mono">
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Platform Build:</span><span className="font-bold text-[#172033]">IBVAP Defense v4.8.2-PROD</span></div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">AI Pipeline Engine:</span><span className="font-bold text-[#2E7D5B]">YOLOv11-Nano + ByteTrack v2.1</span></div>
            <div className="flex justify-between py-1 border-b border-[#F5F7FA]"><span className="text-[#667085]">Edge Node Storage:</span><span className="text-[#172033]">Store-and-Forward SQLite Sync</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};
