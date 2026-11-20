import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AQIBadge } from '../ui/AQIBadge';
import { 
  Wind, 
  MapPin, 
  RefreshCw, 
  Moon, 
  Sun, 
  Menu, 
  X,
  Sparkles
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu, isMobileMenuOpen }) => {
  const { 
    currentLocation, 
    airQualityData, 
    setIsLocationModalOpen, 
    refreshData, 
    isLoading, 
    isDarkMode, 
    toggleTheme 
  } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-bw-border bg-bw-bg/85 backdrop-blur-md transition-colors duration-200">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Mobile hamburger & Logo */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-bw-secondary hover:text-bw-text hover:bg-bw-surface transition-colors"
            aria-label="Toggle Navigation"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-500 flex items-center justify-center text-white shadow-glow-primary group-hover:scale-105 transition-transform">
              <Wind className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-bw-text flex items-center gap-1.5">
                BreatheWise <span className="text-emerald-500 dark:text-emerald-400 text-xs px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 font-mono">AI</span>
              </span>
              <span className="text-[10px] text-bw-secondary font-medium tracking-wide">
                Urban Air Intelligence
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Location Selector & Quick Indicator */}
        <div className="hidden sm:flex items-center space-x-3">
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-bw-surface border border-bw-border hover:border-emerald-500/40 text-bw-text text-xs md:text-sm font-medium transition-all shadow-sm hover:shadow-glow-primary"
          >
            <MapPin className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <span>{currentLocation.name}</span>
            {currentLocation.country && (
              <span className="text-bw-secondary text-xs">({currentLocation.country})</span>
            )}
            <span className="text-bw-secondary text-[11px] font-mono px-1.5 py-0.5 rounded bg-bw-elevated">Change</span>
          </button>

          {airQualityData?.current && (
            <AQIBadge
              category={airQualityData.current.category}
              aqi={airQualityData.current.aqi}
              size="sm"
            />
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Refresh button */}
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="p-2 rounded-xl text-bw-secondary hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-bw-surface transition-all disabled:opacity-50"
            title="Refresh atmospheric telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-500 dark:text-emerald-400' : ''}`} />
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-bw-secondary hover:text-sky-500 dark:hover:text-sky-400 hover:bg-bw-surface transition-all"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme mode"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* AI Quick CTA */}
          <Link
            to="/assistant"
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-semibold hover:border-emerald-400 transition-all shadow-glow-primary"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            <span>Ask AI Companion</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
