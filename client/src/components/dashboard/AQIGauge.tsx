import React from 'react';
import { AQIResult } from '../../types';
import { AQIBadge } from '../ui/AQIBadge';
import { ShieldCheck, Info, Gauge, ArrowUpRight } from 'lucide-react';

interface AQIGaugeProps {
  current: AQIResult;
  usAqi?: number;
  europeanAqi?: number;
  locationName: string;
}

export const AQIGauge: React.FC<AQIGaugeProps> = ({ 
  current, 
  usAqi, 
  europeanAqi,
  locationName 
}) => {
  // Calculate percentage of 500 for gauge arc (capped at 500)
  const clampedAqi = Math.min(Math.max(current.aqi, 0), 500);
  const percentage = (clampedAqi / 500) * 100;

  // Stroke Dasharray for an SVG semi-circle gauge
  const radius = 80;
  const circumference = Math.PI * radius; // 180 degrees arc
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card flex flex-col justify-between relative overflow-hidden">
      {/* Background radial glow matching category */}
      <div 
        className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ backgroundColor: current.color }}
      />

      {/* Header bar */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
              Indian National AQI (NAQI)
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400 font-mono">
              CPCB Method
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 mt-1">
            {locationName} Air Quality
          </h2>
        </div>

        <AQIBadge category={current.category} aqi={current.aqi} size="lg" />
      </div>

      {/* Gauge and primary numbers */}
      <div className="my-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Semi-circle SVG meter */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-48 h-28 flex items-end justify-center">
            <svg viewBox="0 0 180 100" className="w-48 h-28 overflow-visible">
              {/* Background track */}
              <path
                d="M 10 90 A 80 80 0 0 1 170 90"
                fill="none"
                stroke="#172330"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {/* Active colored arc */}
              <path
                d="M 10 90 A 80 80 0 0 1 170 90"
                fill="none"
                stroke={current.color}
                strokeWidth="14"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute bottom-0 flex flex-col items-center text-center">
              <span className="text-4xl md:text-5xl font-black font-mono tracking-tight text-white leading-none">
                {current.aqi}
              </span>
              <span className="text-xs font-medium text-slate-400 mt-1">
                out of 500
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center space-x-1.5 text-xs text-slate-300">
            <span className="text-slate-400">Dominant Pollutant:</span>
            <span className="font-semibold text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/20">
              {current.dominantPollutantName}
            </span>
          </div>
        </div>

        {/* Narrative & Health Advisory */}
        <div className="md:col-span-7 space-y-3.5">
          <div className="p-3.5 rounded-xl bg-[#172330]/70 border border-white/5 space-y-1.5">
            <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              <span>What this reading means:</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#172330]/40 border border-white/5 space-y-1">
            <p className="text-xs font-semibold text-amber-300/90">
              Public Health Advisory:
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              {current.healthAdvisory}
            </p>
          </div>

          {/* Comparative global standard indicators */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-[#080D14]/60 border border-white/5">
              <span className="text-slate-400 block text-[11px]">US EPA Standard</span>
              <span className="font-mono font-bold text-slate-200">
                {usAqi ? `${usAqi} AQI` : 'Modeled CPCB'}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#080D14]/60 border border-white/5">
              <span className="text-slate-400 block text-[11px]">European Air Index</span>
              <span className="font-mono font-bold text-slate-200">
                {europeanAqi ? `${europeanAqi} AQI` : 'Modeled'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer provenance & freshness */}
      <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{current.dataType}</span>
          <span>•</span>
          <span className="text-slate-400">{current.dataSource}</span>
        </div>
        <div className="font-mono text-slate-400">
          Freshness: <span className="text-emerald-400">{current.dataFreshness}</span>
        </div>
      </div>
    </div>
  );
};
