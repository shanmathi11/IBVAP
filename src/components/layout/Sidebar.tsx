import React from 'react';
import { useApp } from '../../context/AppContext';
import { ViewRoute } from '../../types';
import {
  LayoutDashboard,
  Video,
  MapPin,
  Camera,
  Footprints,
  ShieldAlert,
  FileCheck,
  Users,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { currentRoute, setCurrentRoute } = useApp();

  const navItems = [
    {
      group: 'COMMAND',
      items: [
        { id: 'command-center', label: 'Command Center', icon: LayoutDashboard },
        { id: 'live-operations', label: 'Live Operations', icon: Video },
        { id: 'map', label: 'Border Map', icon: MapPin }
      ]
    },
    {
      group: 'SURVEILLANCE',
      items: [
        { id: 'cameras', label: 'Cameras', icon: Camera },
        { id: 'tracks', label: 'Active Tracks', icon: Footprints }
      ]
    },
    {
      group: 'INCIDENTS',
      items: [
        { id: 'incidents', label: 'Active Incidents', icon: ShieldAlert },
        { id: 'evidence', label: 'Evidence', icon: FileCheck }
      ]
    },
    {
      group: 'SYSTEM',
      items: [
        { id: 'users', label: 'Users & Roles', icon: Users },
        { id: 'audit', label: 'Audit Logs', icon: FileText }
      ]
    }
  ];

  return (
    <aside
      className={`bg-[#FFFFFF] border-r border-[#D9E0E7] flex flex-col justify-between transition-all duration-300 z-30 shrink-0 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Branding Section */}
      <div>
        <div className="p-4 border-b border-[#EEF2F6] flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="bg-[#245B8A] text-white p-1.5 rounded shadow-xs flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-black tracking-wider text-base text-[#172033] leading-none font-mono">
                  IBVAP
                </h1>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#667085] mt-0.5">
                  INTELLIGENT BORDER VIDEO ANALYTICS
                </p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="bg-[#245B8A] text-white p-1.5 rounded shadow-xs mx-auto">
              <Shield className="w-5 h-5" />
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            className="text-[#667085] hover:text-[#172033] p-1 rounded hover:bg-[#EEF2F6] transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-100px)]">
          {navItems.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {!collapsed && (
                <h3 className="px-3 text-[10px] font-bold text-[#667085] uppercase tracking-wider mb-1">
                  {section.group}
                </h3>
              )}
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = currentRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentRoute(item.id as ViewRoute)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#245B8A]/10 text-[#245B8A] border-l-3 border-[#245B8A]'
                        : 'text-[#667085] hover:bg-[#EEF2F6] hover:text-[#172033]'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#245B8A]' : 'text-[#667085]'}`} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
