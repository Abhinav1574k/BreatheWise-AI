import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Clock, AlertTriangle, ShieldCheck, Home, Leaf, ArrowRight } from 'lucide-react';

interface AIDailyInsightProps {
  insight: {
    summary: string;
    bestOutdoorWindow: string;
    peakPollutionWindow: string;
    recommendedActions: string[];
    indoorTip: string;
    environmentalInsight: string;
  };
  locationName: string;
}

export const AIDailyInsight: React.FC<AIDailyInsightProps> = ({ insight, locationName }) => {
  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101923] via-[#101923] to-[#172330] border border-emerald-500/20 shadow-card space-y-5 relative overflow-hidden">
      {/* Decorative emerald gradient flare */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              BreatheWise AI Daily Briefing
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-300">
                Context-Aware
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Personalized protective intelligence for {locationName}
            </p>
          </div>
        </div>

        <Link
          to="/assistant"
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all group"
        >
          <span>Ask Custom Questions</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Core Summary */}
      <div className="p-4 rounded-xl bg-[#080D14]/70 border border-white/5 relative z-10">
        <p className="text-sm text-slate-200 leading-relaxed font-normal">
          {insight.summary}
        </p>
      </div>

      {/* Grid of Decision Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 relative z-10">
        
        {/* Window 1: Best Outdoor Window */}
        <div className="p-3.5 rounded-xl bg-[#172330]/60 border border-white/5 space-y-1.5">
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Optimal Outdoor Window</span>
          </div>
          <p className="text-sm font-bold text-slate-100 font-mono">
            {insight.bestOutdoorWindow}
          </p>
          <p className="text-[11px] text-slate-400 leading-normal">
            Lowest diurnal particulate density. Best for runs, walks, and grocery transit.
          </p>
        </div>

        {/* Window 2: Peak Pollution Window */}
        <div className="p-3.5 rounded-xl bg-[#172330]/60 border border-white/5 space-y-1.5">
          <div className="flex items-center space-x-2 text-xs font-semibold text-rose-400">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Peak Exposure Hazard</span>
          </div>
          <p className="text-sm font-bold text-slate-100 font-mono">
            {insight.peakPollutionWindow}
          </p>
          <p className="text-[11px] text-slate-400 leading-normal">
            Surface inversion and rush hour exhaust converge. Keep windows shut.
          </p>
        </div>

        {/* Window 3: Indoor Guidance */}
        <div className="p-3.5 rounded-xl bg-[#172330]/60 border border-white/5 space-y-1.5 md:col-span-2 lg:col-span-1">
          <div className="flex items-center space-x-2 text-xs font-semibold text-sky-400">
            <Home className="w-3.5 h-3.5" />
            <span>Indoor Air Strategy</span>
          </div>
          <p className="text-xs text-slate-200 font-medium leading-relaxed">
            {insight.indoorTip}
          </p>
          <p className="text-[11px] text-slate-400">
            Keep kitchen exhaust active during high-heat cooking.
          </p>
        </div>
      </div>

      {/* Actionable Recommendations Checklist */}
      <div className="space-y-2 relative z-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recommended Protective Actions Today
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {insight.recommendedActions.map((action, idx) => (
            <div
              key={idx}
              className="flex items-start space-x-2.5 p-3 rounded-xl bg-[#080D14]/50 border border-white/5 text-xs text-slate-300"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{action}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Environmental Carbon Insight */}
      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center space-x-3 text-xs text-emerald-300 relative z-10">
        <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <p className="leading-relaxed">
          <strong className="text-emerald-200">Eco-Impact Tip: </strong>
          {insight.environmentalInsight}
        </p>
      </div>
    </div>
  );
};
