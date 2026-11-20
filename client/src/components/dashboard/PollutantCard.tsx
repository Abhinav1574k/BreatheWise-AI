import React from 'react';
import { PollutantSubIndex } from '../../types';
import { AQIBadge } from '../ui/AQIBadge';

interface PollutantCardProps {
  item: PollutantSubIndex;
  isDominant?: boolean;
}

export const PollutantCard: React.FC<PollutantCardProps> = ({ item, isDominant }) => {
  // Safe limits based on CPCB 24-hr standards for "Good/Satisfactory" category
  const getThresholdInfo = (pollutant: string) => {
    switch (pollutant) {
      case 'pm2_5':
        return { safe: '≤ 30 µg/m³ (CPCB Good)', who: '15 µg/m³' };
      case 'pm10':
        return { safe: '≤ 50 µg/m³ (CPCB Good)', who: '45 µg/m³' };
      case 'nitrogen_dioxide':
        return { safe: '≤ 40 µg/m³ (CPCB Good)', who: '25 µg/m³' };
      case 'sulphur_dioxide':
        return { safe: '≤ 40 µg/m³ (CPCB Good)', who: '40 µg/m³' };
      case 'carbon_monoxide':
        return { safe: '≤ 1.0 mg/m³ (CPCB Good)', who: '4.0 mg/m³' };
      case 'ozone':
        return { safe: '≤ 50 µg/m³ (CPCB Good)', who: '100 µg/m³' };
      default:
        return { safe: 'Standards verified', who: 'N/A' };
    }
  };

  const threshold = getThresholdInfo(item.pollutant);
  const percentage = Math.min((item.subIndex / 500) * 100, 100);

  return (
    <div className={`p-4 rounded-xl bg-[#101923] border transition-all ${
      isDominant 
        ? 'border-emerald-500/50 shadow-glow-primary' 
        : 'border-white/5 hover:border-white/10 hover:shadow-card hover:-translate-y-0.5 transition-transform'
    }`}>
      {/* Top title and category badge */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            {item.pollutant.toUpperCase().replace('_', '.')}
          </span>
          <h4 className="text-sm font-semibold text-slate-200 line-clamp-1 mt-0.5">
            {item.name}
          </h4>
        </div>
        <AQIBadge category={item.category} size="sm" showDot={false} />
      </div>

      {/* Main concentration value */}
      <div className="my-3 flex items-baseline space-x-2">
        <span className="text-2xl font-bold font-mono text-white tracking-tight">
          {item.value}
        </span>
        <span className="text-xs text-slate-400 font-mono">
          {item.unit}
        </span>
      </div>

      {/* CPCB Sub-index bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>Sub-Index Score</span>
          <span className="font-mono font-medium text-slate-200">{item.subIndex} / 500</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#172330] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${percentage}%`, backgroundColor: item.color }}
          />
        </div>
      </div>

      {/* Benchmark safe threshold */}
      <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
        <span>Clean Target:</span>
        <span className="text-slate-300 font-medium">{threshold.safe}</span>
      </div>
    </div>
  );
};
