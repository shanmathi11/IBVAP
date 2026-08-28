import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RoleBadge } from '../components/common/RoleBadge';
import { Users, UserPlus, Shield, CheckCircle2 } from 'lucide-react';

export const UserManagementView: React.FC = () => {
  const { users, addToast } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [opId, setOpId] = useState('');
  const [email, setEmail] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      type: 'success',
      title: 'AUTHORIZED USER ADDED',
      message: `Account ${opId} (${name}) granted Administrator access.`,
      timestamp: new Date().toLocaleTimeString()
    });
    setShowAddModal(false);
    setName('');
    setOpId('');
    setEmail('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
            Authorized Administrator Personnel Registry
          </h3>
          <p className="text-xs text-[#667085]">Controlled access access for border command & control operators</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" /> Add Authorized User
        </button>
      </div>

      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F7FA] border-b border-[#D9E0E7] text-[#667085] text-[11px]">
                <th className="py-3 px-4 font-bold">Operator ID</th>
                <th className="py-3 px-4 font-bold">Full Name</th>
                <th className="py-3 px-4 font-bold">Assigned Role</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Last Active</th>
                <th className="py-3 px-4 font-bold">Contact Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {users.map(usr => (
                <tr key={usr.id} className="hover:bg-[#EEF2F6]/60 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#245B8A]">{usr.operatorId}</td>
                  <td className="py-3 px-4 font-bold text-[#172033]">{usr.name}</td>
                  <td className="py-3 px-4"><RoleBadge /></td>
                  <td className="py-3 px-4">
                    <span className="bg-[#2E7D5B]/10 text-[#2E7D5B] text-[11px] font-bold px-2 py-0.5 rounded border border-[#2E7D5B]/30">
                      Active
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#667085] font-mono">{usr.lastActive}</td>
                  <td className="py-3 px-4 text-[#667085] font-mono">{usr.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-lg shadow-xl max-w-md w-full p-5 space-y-4">
            <h3 className="font-bold text-base text-[#172033]">Add Authorized Administrator</h3>
            <p className="text-xs text-[#667085]">All granted personnel automatically receive full ADMIN authorization.</p>
            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#172033] mb-1">Operator ID</label>
                <input required type="text" value={opId} onChange={e => setOpId(e.target.value)} placeholder="OP-4824" className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E0E7] rounded" />
              </div>
              <div>
                <label className="block font-bold text-[#172033] mb-1">Full Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="S. Patel" className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E0E7] rounded" />
              </div>
              <div>
                <label className="block font-bold text-[#172033] mb-1">Email</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="s.patel@defense.gov.in" className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E0E7] rounded" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-1.5 text-[#667085] bg-white border border-[#D9E0E7] rounded">Cancel</button>
                <button type="submit" className="px-4 py-1.5 text-white bg-[#245B8A] font-bold rounded">Add User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
