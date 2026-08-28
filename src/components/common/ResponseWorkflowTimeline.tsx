import React from 'react';
import { Incident } from '../../types';
import { CheckCircle2, Clock, Circle } from 'lucide-react';

interface ResponseWorkflowTimelineProps {
  incident: Incident;
}

export const ResponseWorkflowTimeline: React.FC<ResponseWorkflowTimelineProps> = ({ incident }) => {
  const isBaseAlerted = incident.baseAlerted || incident.status === 'BASE ALERTED' || incident.status === 'VERIFIED' || incident.status === 'FIELD RESPONSE' || incident.status === 'RESOLVED';
  const isVerified = incident.status === 'VERIFIED' || incident.status === 'RESOLVED' || incident.verifiedBy !== undefined;
  const isResolved = incident.status === 'RESOLVED';

  const steps = [
    {
      label: 'AI Detection',
      time: incident.timeAgo,
      status: 'Completed',
      done: true,
      color: 'text-[#2E7D5B]'
    },
    {
      label: 'Operator Review',
      time: '14:32:20',
      status: 'Completed',
      done: true,
      color: 'text-[#2E7D5B]'
    },
    {
      label: 'Base 15 Alert',
      time: incident.baseAlertTimestamp || (isBaseAlerted ? '14:33:04' : 'Pending'),
      status: isBaseAlerted ? 'Sent' : 'Pending',
      done: isBaseAlerted,
      color: isBaseAlerted ? 'text-[#2E7D5B]' : 'text-[#667085]'
    },
    {
      label: 'Field Verification',
      time: isVerified ? incident.verificationTimestamp || '14:34:12' : 'Pending',
      status: isVerified ? 'Verified' : isBaseAlerted ? 'Awaiting' : 'Pending',
      done: isVerified,
      active: isBaseAlerted && !isVerified,
      color: isVerified ? 'text-[#2E7D5B]' : isBaseAlerted ? 'text-[#C58A18]' : 'text-[#667085]'
    },
    {
      label: 'Incident Resolution',
      time: isResolved ? '14:38:00' : 'Pending',
      status: isResolved ? 'Resolved' : 'Pending',
      done: isResolved,
      color: isResolved ? 'text-[#2E7D5B]' : 'text-[#667085]'
    }
  ];

  return (
    <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-sm">
      <h4 className="text-xs font-bold text-[#172033] uppercase tracking-wider mb-3">
        Response Workflow
      </h4>
      <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D9E0E7]">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs relative pl-7">
            <div className="absolute left-1.5 top-0.5 transform -translate-x-1/2 bg-white p-0.5">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-[#2E7D5B]" />
              ) : step.active ? (
                <Clock className="w-4 h-4 text-[#C58A18] animate-pulse" />
              ) : (
                <Circle className="w-4 h-4 text-[#D9E0E7]" />
              )}
            </div>
            <div>
              <span className="font-semibold text-[#172033]">{step.label}</span>
              <span className="text-[11px] text-[#667085] ml-2 font-mono">{step.time}</span>
            </div>
            <span className={`font-semibold ${step.color}`}>{step.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
