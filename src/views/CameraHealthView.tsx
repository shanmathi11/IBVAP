import React from 'react';
import { useApp } from '../context/AppContext';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { Activity, RefreshCw, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const CameraHealthView: React.FC = () => {
  const { healthItems, addToast } = useApp();

  const handleRetryStream = (camId: string) => {
    addToast({
      type: 'info',
      title: 'STREAM RESTART TRIGGERED',
      message: `Re-initializing RTSP stream for Camera ${camId}...`,
      timestamp: new Date().toLocaleTimeString()
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Camera Health & Stream Telemetry Dashboard
          </h3>
          <p className="text-xs text-[#667085]">Real-time detection for stream freeze, blur, black screen, and packet drops</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-[#2E7D5B] bg-[#2E7D5B]/10 px-2.5 py-1 rounded border border-[#2E7D5B]/30">11 Operational</span>
          <span className="text-[#C58A18] bg-[#C58A18]/10 px-2.5 py-1 rounded border border-[#C58A18]/30">1 Degraded (C09)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {healthItems.map(item => (
          <div
            key={item.id}
            className={`bg-[#FFFFFF] border rounded-lg p-4 shadow-sm space-y-3 ${
              item.status === 'DEGRADED' ? 'border-[#C58A18] ring-1 ring-[#C58A18]/30' : 'border-[#D9E0E7]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className={`w-4 h-4 ${item.status === 'DEGRADED' ? 'text-[#C58A18]' : 'text-[#2E7D5B]'}`} />
                <h4 className="font-bold text-sm text-[#172033] font-mono">{item.id}</h4>
              </div>
              <StatusIndicator status={item.status} label={item.status} />
            </div>

            <p className="text-xs text-[#667085] truncate font-medium">{item.name}</p>

            <div className="bg-[#F5F7FA] p-3 rounded border border-[#D9E0E7] space-y-1.5 text-xs font-mono">
              <div className="flex justify-between"><span className="text-[#667085]">FPS:</span><span className="font-bold text-[#172033]">{item.fps} fps</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Frame Age:</span><span className="text-[#172033]">{item.frameAgeSec}s</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Image Quality:</span><span className={`font-bold ${item.qualityPct > 80 ? 'text-[#2E7D5B]' : 'text-[#C58A18]'}`}>{item.qualityPct}%</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Connectivity:</span><span className="text-[#172033]">{item.connectivity}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Freeze Detection:</span><span className={item.freezeDetected ? 'text-[#C58A18] font-bold' : 'text-[#2E7D5B]'}>{item.freezeDetected ? '⚠ Detected' : 'Clear'}</span></div>
              <div className="flex justify-between"><span className="text-[#667085]">Blur / Black Screen:</span><span className={item.blurDetected ? 'text-[#C58A18] font-bold' : 'text-[#2E7D5B]'}>{item.blurDetected ? '⚠ Blur Flagged' : 'Clear'}</span></div>
            </div>

            <button
              onClick={() => handleRetryStream(item.id)}
              className="w-full py-2 bg-[#EEF2F6] hover:bg-[#D9E0E7] text-[#172033] font-bold rounded text-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-sync Stream
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
