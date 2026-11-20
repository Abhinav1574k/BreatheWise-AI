import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Wind, 
  Sparkles, 
  CalendarClock, 
  Home, 
  MapPin, 
  Leaf, 
  ShieldCheck, 
  ArrowRight, 
  Activity, 
  CheckCircle2, 
  Users, 
  BarChart3, 
  Zap,
  Globe2,
  Lock,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { AQIBadge } from '../components/ui/AQIBadge';

export const LandingPage: React.FC = () => {
  const { isDarkMode, toggleTheme } = useApp();

  return (
    <div className="min-h-screen bg-bw-bg text-bw-text selection:bg-emerald-500/20 selection:text-emerald-300 transition-colors duration-200">
      
      {/* 1. Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full border-b border-bw-border bg-bw-bg/90 backdrop-blur-md transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-500 flex items-center justify-center text-white shadow-glow-primary">
              <Wind className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-bw-text flex items-center gap-1.5">
              BreatheWise <span className="text-emerald-500 dark:text-emerald-400 text-xs px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 font-mono">AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8 text-sm text-bw-secondary">
            <a href="#overview" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Overview</a>
            <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How It Works</a>
            <a href="#impact" className="hover:text-emerald-400 transition-colors">Impact</a>
            <a href="#why-breathewise" className="hover:text-emerald-400 transition-colors">Why BreatheWise</a>
          </div>

          <div className="flex items-center space-x-2.5">
            {/* Theme toggle button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-bw-secondary hover:text-sky-500 dark:hover:text-sky-400 hover:bg-bw-surface transition-all"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme mode"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <Link
              to="/dashboard"
              className="text-xs sm:text-sm font-semibold text-bw-secondary hover:text-bw-text px-3 py-1.5 rounded-xl hover:bg-bw-surface transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-xs sm:text-sm font-semibold transition-all shadow-glow-primary flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section id="overview" className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Glow backdrop circles */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-emerald-500/15 to-sky-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Virtual Challenge 06: Urban Air Quality Assistant</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-[5.25rem] font-extrabold tracking-tight text-white leading-[1.08]">
            The air around you tells a story.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400">
              We help you make smarter decisions.
            </span>
          </h1>

          <p className="text-base sm:text-xl lg:text-[1.35rem] text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed mt-2">
            Understand your air. Plan your day. Protect what matters. Environmental intelligence powered by Gemini AI, using modelled estimates evaluated against Indian CPCB methodology.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm transition-all shadow-glow-primary flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4 text-slate-950" />
              <span>Explore Air Quality</span>
            </Link>
            <Link
              to="/assistant"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#101923] hover:bg-[#172330] border border-white/10 hover:border-emerald-500/30 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Meet Your AI Companion</span>
            </Link>
          </div>
        </div>

        {/* 3. Live Intelligence Preview Graphic */}
        <div className="max-w-5xl mx-auto mt-10 relative z-10">
          <div className="p-2 sm:p-3 rounded-2xl bg-[#101923]/90 border border-white/10 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 text-xs text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold text-slate-300">Live City Simulation Preview: New Delhi NCR</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                CPCB-Method Modelled Estimate
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
              {/* Card 1 */}
              <div className="p-4 rounded-xl bg-[#080D14] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-mono">CURRENT NAQI</span>
                  <AQIBadge category="Moderate" aqi={164} size="sm" />
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-mono font-bold text-yellow-400">164</span>
                  <span className="text-xs text-slate-400">Moderate</span>
                </div>
                <p className="text-xs text-slate-400">
                  Dominant: <strong className="text-slate-200">PM2.5 (68 µg/m³)</strong>. Safe for brief commutes with mask.
                </p>
              </div>

              {/* Card 2 */}
              <div className="p-4 rounded-xl bg-[#080D14] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-mono">OPTIMAL EXPOSURE WINDOW</span>
                  <CalendarClock className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-lg font-mono font-bold text-emerald-400">
                  11:30 AM – 02:00 PM
                </div>
                <p className="text-xs text-slate-400">
                  Solar thermal boundary dispersion lowers particulate concentration.
                </p>
              </div>

              {/* Card 3 */}
              <div className="p-4 rounded-xl bg-[#080D14] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-mono">AI COMPANION RECOMMENDATION</span>
                  <Sparkles className="w-4 h-4 text-sky-400" />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  "Shift endurance runs indoors. Open cross-ventilation windows between 12-2 PM."
                </p>
                <span className="text-[10px] text-slate-500 block">Open-Meteo & Gemini Engine</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-[#080D14]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
              Intelligence Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Beyond simple AQI numbers. Full contextual clarity.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Six dedicated intelligence modules designed for urban citizens, athletes, parents, and environmentalists.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <Wind className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Air Intelligence</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                6-pollutant breakdown (PM₂.₅, PM₁₀, NO₂, SO₂, CO, O₃), CPCB-methodology modelled index calculation, and 24-hour diurnal trend forecasting.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Air Companion</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Powered by Google Gemini 2.5. Ask contextual questions about exercise safety, mask filtration types, and pollution sources with medical disclaimers.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <CalendarClock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Smart Day Planner</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Aligns your daily routine (commute, outdoor workouts, school drop-offs) with hourly pollutant forecasts to minimize respiratory deposition.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
                <Home className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Indoor Air Coach</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Room-by-room guidance for bedrooms, kitchens, and offices. Air purifier CADR guidelines, cooking ventilation rules, and dust control protocols.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                <Globe2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Community Pollution Map</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Interactive Leaflet geospatial viewer with OpenStreetMap cartography. Inspect regional model grid estimates and verified monitoring stations.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 hover:border-emerald-500/30 hover:shadow-glow-primary hover:-translate-y-0.5 transition-all space-y-3 group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Eco Impact Tracker</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Log public transit, cycling, and carpooling. Calculate scientifically transparent avoided emissions (g CO₂e/km) using ARAI/EPA benchmarks.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. How It Works: UNDERSTAND -> PERSONALIZE -> RECOMMEND -> MEASURE */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-[#101923]/40">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
              The BreatheWise Philosophy
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              How BreatheWise AI Works
            </h2>
            <p className="text-sm text-slate-400">
              A 4-stage systematic loop from atmospheric telemetry to measurable collective impact.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 space-y-3 relative">
              <span className="text-4xl font-extrabold font-mono text-emerald-500/30">01</span>
              <h3 className="text-lg font-bold text-white">UNDERSTAND</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Aggregate modelled atmospheric pollutant concentrations and compute CPCB-equivalent sub-indices with full data-source transparency.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 space-y-3 relative">
              <span className="text-4xl font-extrabold font-mono text-sky-500/30">02</span>
              <h3 className="text-lg font-bold text-white">PERSONALIZE</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Incorporate individual health profiles: children, asthma/respiratory sensitivity, seniors, athletes, and daily commuters.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 space-y-3 relative">
              <span className="text-4xl font-extrabold font-mono text-teal-500/30">03</span>
              <h3 className="text-lg font-bold text-white">RECOMMEND</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Gemini AI generates non-alarmist, scientifically explainable mitigation schedules, optimal workout times, and indoor ventilation plans.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-[#101923] border border-white/5 space-y-3 relative">
              <span className="text-4xl font-extrabold font-mono text-emerald-500/30">04</span>
              <h3 className="text-lg font-bold text-white">MEASURE</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Record sustainable travel choices and calculate estimated personal avoided carbon emissions with documented ARAI factors.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Why BreatheWise AI */}
      <section id="why-breathewise" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-[#080D14]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
              Why BreatheWise
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Explainable AI, contextual decisions, and scientific integrity.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Unlike generic weather widgets or simplistic chatbot wrappers, BreatheWise AI applies environmental atmospheric physics and CPCB-equivalent methodology on modelled atmospheric data to provide genuine decision support.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>No Fake Station Data:</strong> Transparent disclosure of model-based atmospheric estimates vs physical ground stations.</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>No US-to-Indian AQI Relabeling:</strong> Exact piecewise linear CPCB sub-index formulas executed server-side.</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Strict Medical Disclaimers:</strong> Environmental exposure prevention without medical diagnoses or pharmacological claims.</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Dual-Engine Reliability:</strong> Gemini 2.5 Flash GenAI SDK with deterministic offline rule fallback.</span>
              </div>
            </div>
          </div>

          {/* Right visual card */}
          <div className="p-8 rounded-2xl bg-gradient-to-br from-[#101923] to-[#172330] border border-white/10 shadow-2xl space-y-6">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Production-Ready Compliance</h3>
            </div>
            
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#080D14]/70 border border-white/5 space-y-1">
                <span className="font-semibold text-slate-200 block">Indian NAQI Breakpoints</span>
                <span className="text-slate-400">Good (0-50), Satisfactory (51-100), Moderate (101-200), Poor (201-300), Very Poor (301-400), Severe (401-500).</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#080D14]/70 border border-white/5 space-y-1">
                <span className="font-semibold text-slate-200 block">Atmospheric Modeling</span>
                <span className="text-slate-400">Integrated Open-Meteo European CAMS and ECMWF planetary boundary layer forecasts.</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#080D14]/70 border border-white/5 space-y-1">
                <span className="font-semibold text-slate-200 block">Data Privacy</span>
                <span className="text-slate-400">Zero mandatory personal identification. Full guest mode with local persistence.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Environmental Impact CTA Section */}
      <section id="impact" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-gradient-to-b from-[#080D14] to-[#101923]">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
            <Leaf className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to breathe cleaner and live smarter?
          </h2>

          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Join conscious citizens taking proactive control of urban air quality exposure while cutting personal mobility carbon footprints.
          </p>

          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-slate-950 font-bold text-sm transition-all shadow-glow-primary"
            >
              <span>Launch BreatheWise Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="w-full border-t border-white/5 bg-[#080D14] text-slate-400 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
            <div className="space-y-2">
              <span className="font-bold text-white text-sm">BreatheWise AI</span>
              <p className="text-slate-400">
                Breathe Better. Live Smarter. Competitive MVP for PromptWars Virtual Challenge 06.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="font-semibold text-slate-200 block uppercase tracking-wider text-[11px]">Telemetry</span>
              <p className="text-slate-400">Open-Meteo Air Quality API</p>
              <p className="text-slate-400">OpenStreetMap & Nominatim</p>
              <p className="text-slate-400">CPCB National AQI Index</p>
            </div>
            <div className="space-y-1.5">
              <span className="font-semibold text-slate-200 block uppercase tracking-wider text-[11px]">AI & Architecture</span>
              <p className="text-slate-400">Google Gemini 2.5 Flash SDK</p>
              <p className="text-slate-400">React + Vite + TypeScript</p>
              <p className="text-slate-400">Express + MongoDB</p>
            </div>
            <div className="space-y-1.5">
              <span className="font-semibold text-slate-200 block uppercase tracking-wider text-[11px]">Legal & Medical</span>
              <p className="text-slate-400 leading-normal">
                Environmental decision support only. Not intended to diagnose, treat, cure, or prevent any cardiopulmonary disease.
              </p>
            </div>
          </div>
          <div className="pt-6 border-t border-white/5 text-center text-[11px] text-slate-400">
            © {new Date().getFullYear()} BreatheWise AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
