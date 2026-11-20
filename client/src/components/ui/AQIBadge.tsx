import React from 'react';
import { AQICategory } from '../../types';

interface AQIBadgeProps {
  category: AQICategory;
  aqi?: number;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

export const AQIBadge: React.FC<AQIBadgeProps> = ({ 
  category, 
  aqi, 
  size = 'md', 
  showDot = true 
}) => {
  const getColors = () => {
    switch (category) {
      case 'Good':
        return {
          bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
          dot: 'bg-emerald-500',
        };
      case 'Satisfactory':
        return {
          bg: 'bg-lime-500/15 border-lime-500/30 text-lime-400',
          dot: 'bg-lime-500',
        };
      case 'Moderate':
        return {
          bg: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400',
          dot: 'bg-yellow-500',
        };
      case 'Poor':
        return {
          bg: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
          dot: 'bg-orange-500',
        };
      case 'Very Poor':
        return {
          bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
          dot: 'bg-rose-500',
        };
      case 'Severe':
        return {
          bg: 'bg-red-950/70 border-red-700/50 text-red-400',
          dot: 'bg-red-600',
        };
      default:
        return {
          bg: 'bg-slate-800 border-slate-700 text-slate-300',
          dot: 'bg-slate-400',
        };
    }
  };

  const { bg, dot } = getColors();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 space-x-1.5',
    md: 'text-xs md:text-sm px-2.5 py-1 space-x-2',
    lg: 'text-sm md:text-base px-3.5 py-1.5 space-x-2.5 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${sizeClasses[size]} ${bg}`}
    >
      {showDot && (
        <span className={`w-2 h-2 rounded-full ${dot} animate-pulse`} />
      )}
      <span>{category}</span>
      {aqi !== undefined && (
        <span className="opacity-80 font-mono text-xs">({aqi})</span>
      )}
    </span>
  );
};
