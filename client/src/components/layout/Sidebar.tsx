import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  CalendarClock, 
  Home, 
  Map, 
  Users, 
  Leaf, 
  Settings, 
  ShieldCheck, 
  Info
} from 'lucide-react';

interface SidebarProps {
  onCloseMobileMenu?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobileMenu }) => {
  const { airQualityData } = useApp();

  const navItems = [
    { to: '/dashboard', label: 'Air Intelligence', icon: LayoutDashboard },
    { to: '/assistant', label: 'AI Air Companion', icon: Sparkles, badge: 'Gemini' },
    { to: '/planner', label: 'Smart Day Planner', icon: CalendarClock },
    { to: '/indoor', label: 'Indoor Air Coach', icon: Home },
    { to: '/explore', label: 'Pollution Map', icon: Map },
    { to: '/community', label: 'Community Insights', icon: Users },
    { to: '/impact', label: 'Eco Impact Tracker', icon: Leaf },
    { to: '/settings', label: 'Preferences & Profile', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-white/5 bg-[#080D14] flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 select-none">
      {/* Navigation links */}
      <div className="p-3.5 space-y-1">
        <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Platform Modules
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobileMenu}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-[#172330] text-emerald-400 border border-emerald-500/20 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#101923]'
                }`
              }
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-4 h-4 transition-colors group-hover:text-emerald-400" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20 font-semibold">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Bottom Status Card: Data Integrity Badge */}
      <div className="p-3.5 border-t border-white/5 space-y-2">
        <div className="p-3 rounded-xl bg-[#101923] border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Data Transparency</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Standard: <span className="text-slate-200 font-mono">Modelled CPCB-Equivalent</span>. 
            Hourly atmospheric telemetry from Open-Meteo CAMS models.
          </p>
          {airQualityData?.current && (
            <div className="text-[10px] text-slate-500 flex items-center justify-between font-mono pt-1 border-t border-white/5">
              <span>Freshness:</span>
              <span className="text-emerald-400">Live Models</span>
            </div>
          )}
        </div>

        <div className="px-2 text-[10px] text-slate-400 flex items-center justify-between">
          <span>BreatheWise v1.0 MVP</span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </span>
        </div>
      </div>
    </aside>
  );
};
