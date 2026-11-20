import React from 'react';
import { Wind, ShieldAlert, ExternalLink, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-white/5 bg-[#080D14] text-slate-400 py-10 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Philosophy */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Wind className="w-4 h-4" />
              </div>
              <span className="font-bold text-white tracking-tight">BreatheWise AI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Breathe Better. Live Smarter. An AI-powered environmental intelligence platform turning atmospheric complexity into clear, daily protective decisions.
            </p>
          </div>

          {/* Col 2: Regulatory & Science Sources */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Data Sources & Standards</p>
            <ul className="text-xs space-y-1.5 text-slate-400">
              <li>
                <a 
                  href="https://cpcb.nic.in/National-Air-Quality-Index/" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1"
                >
                  CPCB Indian NAQI Standard <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://open-meteo.com/en/docs/air-quality-api" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1"
                >
                  Open-Meteo Air Quality API <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.openstreetmap.org/copyright" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-emerald-400 transition-colors flex items-center gap-1"
                >
                  OpenStreetMap & Nominatim <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <span className="text-slate-400">Google Gemini 2.5 AI SDK</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Core Capabilities */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Intelligence Modules</p>
            <ul className="text-xs space-y-1.5 text-slate-400">
              <li>Understand: 6-Pollutant CPCB Sub-indices</li>
              <li>Personalize: Vulnerability Risk Profiles</li>
              <li>Recommend: Smart Day Exposure Planner</li>
              <li>Measure: ARAI/EPA Carbon Offset Tracker</li>
            </ul>
          </div>

          {/* Col 4: Medical & Data Integrity Disclaimer */}
          <div className="space-y-2 md:col-span-1">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-400/90">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Medical & Scientific Notice</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              BreatheWise AI is an environmental intelligence platform for decision-support and exposure mitigation. It does NOT provide clinical medical diagnoses, pharmaceutical prescriptions, or therapy. Consult a physician for acute respiratory distress.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} BreatheWise AI. Built for PromptWars Challenge 06: Urban Air Quality Assistant.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1">
              Engineered with <Heart className="w-3 h-3 text-emerald-400 fill-emerald-400" /> for urban public health
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
