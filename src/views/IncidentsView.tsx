import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ThreatScoreBadge } from '../components/common/ThreatScoreBadge';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { ShieldAlert, Search, Filter, ArrowRight } from 'lucide-react';

export const IncidentsView: React.FC = () => {
  const { incidents, setSelectedIncidentId, setCurrentRoute } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.cameraId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && inc.status !== 'RESOLVED' && inc.status !== 'FALSE POSITIVE') ||
      inc.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header & Filter Controls */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Border Incident Log & Response Workflow
          </h3>
          <p className="text-xs text-[#667085]">Verified AI detections and dispatched base operations</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search Incident ID, Camera..."
              className="text-xs pl-9 pr-3 py-2 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md focus:outline-none focus:border-[#245B8A]"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="text-xs p-2 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Threats Only</option>
            <option value="AWAITING VERIFICATION">Awaiting Verification</option>
            <option value="BASE ALERTED">Base Alerted</option>
            <option value="VERIFIED">Verified</option>
            <option value="FALSE POSITIVE">False Positive</option>
          </select>
        </div>
      </div>

      {/* Incident Table matching Prompt #30 */}
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F7FA] border-b border-[#D9E0E7] text-[#667085] text-[11px]">
                <th className="py-3 px-4 font-bold">Incident ID</th>
                <th className="py-3 px-4 font-bold">Date / Time</th>
                <th className="py-3 px-4 font-bold">Camera</th>
                <th className="py-3 px-4 font-bold">Location</th>
                <th className="py-3 px-4 font-bold">Event Type</th>
                <th className="py-3 px-4 font-bold">Threat Score</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Verified By</th>
                <th className="py-3 px-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map(inc => (
                  <tr key={inc.id} className="hover:bg-[#EEF2F6]/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#245B8A] text-sm">{inc.id}</td>
                    <td className="py-3 px-4 font-mono text-[#667085]">{inc.timestamp}</td>
                    <td className="py-3 px-4 font-mono text-[#172033] font-semibold">{inc.cameraId}</td>
                    <td className="py-3 px-4 text-[#172033]">{inc.location}</td>
                    <td className="py-3 px-4 font-bold text-[#172033]">{inc.title}</td>
                    <td className="py-3 px-4">
                      <ThreatScoreBadge score={inc.threatScore} level={inc.threatLevel} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusIndicator status={inc.status} label={inc.status} />
                    </td>
                    <td className="py-3 px-4 text-[#667085] font-medium">{inc.verifiedBy || '—'}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => {
                          setSelectedIncidentId(inc.id);
                          setCurrentRoute('incident-detail');
                        }}
                        className="px-3 py-1 bg-[#245B8A] hover:bg-[#1d4970] text-white rounded text-[11px] font-bold flex items-center gap-1 shadow-xs"
                      >
                        Investigate <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-[#667085]">
                    No active incidents. Monitored border sectors are clear.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
