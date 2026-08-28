import React from 'react';
import { useApp } from '../context/AppContext';
import { FileText, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs } = useApp();

  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Immutable Operational System Audit Log
          </h3>
          <p className="text-xs text-[#667085]">Cryptographically logged record of all human decisions & AI automated triggers</p>
        </div>
        <span className="bg-[#2E7D5B]/10 text-[#2E7D5B] px-3 py-1 rounded border border-[#2E7D5B]/30 text-xs font-bold font-mono flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> AUDIT INTEGRITY SEALED
        </span>
      </div>

      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F7FA] border-b border-[#D9E0E7] text-[#667085] text-[11px]">
                <th className="py-3 px-4 font-bold">Timestamp</th>
                <th className="py-3 px-4 font-bold">Operator / Trigger</th>
                <th className="py-3 px-4 font-bold">Action Taken</th>
                <th className="py-3 px-4 font-bold">Target Record</th>
                <th className="py-3 px-4 font-bold">Result</th>
                <th className="py-3 px-4 font-bold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#EEF2F6]/60 transition-colors font-mono">
                  <td className="py-3 px-4 text-[#245B8A] font-bold">{log.timestamp}</td>
                  <td className="py-3 px-4 font-sans font-bold text-[#172033]">{log.operator}</td>
                  <td className="py-3 px-4 font-sans font-semibold text-[#172033]">{log.action}</td>
                  <td className="py-3 px-4 font-bold text-[#245B8A]">{log.target}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.result === 'SUCCESS'
                        ? 'bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B]/30'
                        : 'bg-[#245B8A]/10 text-[#245B8A] border border-[#245B8A]/30'
                    }`}>
                      {log.result}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-sans text-[#667085] max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
