import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RoleBadge } from '../common/RoleBadge';
import { Bell, LogOut, User } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  description: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ title, description }) => {
  const {
    currentUser,
    logout,
    alerts,
    setCurrentRoute
  } = useApp();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  return (
    <header className="bg-[#FFFFFF] border-b border-[#D9E0E7] px-6 py-3.5 flex items-center justify-between z-20 shrink-0 select-none">
      {/* Title & Context */}
      <div>
        <h2 className="text-lg font-black tracking-wide text-[#172033] font-mono uppercase">
          {title}
        </h2>
        <p className="text-xs text-[#667085] mt-0.5">{description}</p>
      </div>

      {/* Status Indicators & User Profile */}
      <div className="flex items-center gap-4 text-xs font-semibold">
        {/* Alerts Bell */}
        <button
          onClick={() => setCurrentRoute('incidents')}
          className="relative bg-[#EEF2F6] hover:bg-[#D9E0E7] text-[#172033] p-2 rounded-full border border-[#D9E0E7] transition-colors"
          title="Active Alerts"
        >
          <Bell className="w-4 h-4" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#C0393B] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        {/* User Profile Widget */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(prev => !prev)}
            className="flex items-center gap-2 bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#D9E0E7] p-1.5 pr-2.5 rounded-full transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#245B8A] text-white font-bold text-xs flex items-center justify-center border border-white">
              AK
            </div>
            <RoleBadge />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-[#D9E0E7] rounded-md shadow-lg py-1 z-50 text-xs">
              <div className="px-3 py-2 border-b border-[#EEF2F6]">
                <p className="font-bold text-[#172033]">{currentUser.name}</p>
                <p className="text-[10px] text-[#667085]">{currentUser.email}</p>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  setCurrentRoute('users');
                }}
                className="w-full text-left px-3 py-2 text-[#667085] hover:bg-[#EEF2F6] flex items-center gap-2"
              >
                <User className="w-4 h-4" /> Account Details
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                }}
                className="w-full text-left px-3 py-2 text-[#C0393B] hover:bg-[#C0393B]/10 flex items-center gap-2 font-semibold"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
