import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        let icon = <Info className="w-5 h-5 text-[#3976A8]" />;
        let borderClass = 'border-l-4 border-[#3976A8]';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-5 h-5 text-[#2E7D5B]" />;
          borderClass = 'border-l-4 border-[#2E7D5B]';
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle className="w-5 h-5 text-[#C58A18]" />;
          borderClass = 'border-l-4 border-[#C58A18]';
        } else if (toast.type === 'critical') {
          icon = <AlertCircle className="w-5 h-5 text-[#C0393B]" />;
          borderClass = 'border-l-4 border-[#C0393B]';
        }

        return (
          <div
            key={toast.id}
            className={`bg-[#FFFFFF] text-[#172033] border border-[#D9E0E7] shadow-lg rounded-md p-3.5 flex items-start gap-3 pointer-events-auto transition-all ${borderClass}`}
          >
            <div className="shrink-0 mt-0.5">{icon}</div>
            <div className="flex-1 pr-2">
              <div className="flex items-center justify-between">
                <h5 className="font-bold text-xs tracking-tight">{toast.title}</h5>
                <span className="text-[10px] text-[#667085] font-mono">{toast.timestamp}</span>
              </div>
              <p className="text-xs text-[#667085] mt-0.5 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#667085] hover:text-[#172033] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
