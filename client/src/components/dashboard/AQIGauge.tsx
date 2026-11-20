import React from 'react';
import { AQIResult } from '../../types';
import { AQIBadge } from '../ui/AQIBadge';
import { ShieldCheck, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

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
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
              Modelled CPCB-Equivalent Index
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono">
              Model-Based Atmospheric Estimation
            </span>
            {current.cpcbQualified && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 font-mono flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5" />
                CPCB Standard Qualified (≥3 Pollutants)
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
            {locationName} Air Quality Index
          </h2>
        </div>

        <AQIBadge category={current.category} aqi={current.aqi} size="lg" />
      </div>

      {/* Gauge and primary numbers */}
      <div className="my-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Semi-circle SVG meter */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-48 h-28 flex items-end justify-center">
            <svg viewBox="0 0 180 100" className="w-48 h-28 overflow-visible">
              {/* Background track */}
              <path
                d="M 10 90 A 80 80 0 0 1 170 90"
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-[#172330] aqi-gauge-bg-track"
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
        <div className="md:col-span-7 space-y-4">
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
                {usAqi !== undefined ? `${usAqi} AQI` : 'Modelled Equivalent'}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#080D14]/60 border border-white/5">
              <span className="text-slate-400 block text-[11px]">European Air Index</span>
              <span className="font-mono font-bold text-slate-200">
                {europeanAqi !== undefined ? `${europeanAqi} AQI` : 'Modelled Equivalent'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer provenance & freshness */}
      <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="font-medium text-slate-300">{current.dataType}</span>
          </div>
          <span>•</span>
          <span className="text-slate-400">{current.dataSource}</span>
        </div>
        <div className="font-mono text-slate-400 text-xs">
          Freshness: <span className="text-emerald-400">{current.dataFreshness}</span>
        </div>
      </div>
    </div>
  );
};
