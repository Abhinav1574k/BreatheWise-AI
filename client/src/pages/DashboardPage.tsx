import React from 'react';
import { useApp } from '../context/AppContext';
import { AQIGauge } from '../components/dashboard/AQIGauge';
import { PollutantCard } from '../components/dashboard/PollutantCard';
import { ForecastChart } from '../components/dashboard/ForecastChart';
import { AIDailyInsight } from '../components/dashboard/AIDailyInsight';
import { Skeleton } from '../components/ui/Skeleton';
import { 
  MapPin, 
  RefreshCw, 
  ShieldAlert, 
  Sparkles, 
  AlertCircle, 
  Layers, 
  CheckCircle2, 
  ExternalLink 
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { 
    currentLocation, 
    airQualityData, 
    isLoading, 
    error, 
    refreshData, 
    setIsLocationModalOpen,
    userPreferences 
  } = useApp();

  return (
    <div className="space-y-6 pb-12">
      
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span>Environmental Telemetry</span>
            <span>•</span>
            <span className="text-emerald-400 font-mono">Modelled CPCB Framework</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Air Intelligence Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time urban atmospheric monitoring, 24-hr forecasts, and actionable mitigation guidance.
          </p>
        </div>

        {/* Location selector pill & Actions */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-[#101923] border border-white/10 hover:border-emerald-500/40 text-slate-200 text-xs sm:text-sm font-medium transition-all shadow-sm"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>{currentLocation.name}</span>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-400">Change</span>
          </button>

          <button
            onClick={refreshData}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-[#101923] border border-white/10 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 transition-all disabled:opacity-50"
            title="Refresh Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error Banner if API fails */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center space-x-3 text-xs text-rose-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="leading-relaxed">
            {error}. BreatheWise is currently displaying estimated atmospheric modeling data.
          </p>
        </div>
      )}

      {/* Loading Skeleton State */}
      {isLoading && !airQualityData ? (
        <div className="space-y-6">
          <Skeleton className="h-72 w-full" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      ) : airQualityData ? (
        <>
          {/* 2. Primary AQI Panel */}
          <AQIGauge
            current={airQualityData.current}
            usAqi={airQualityData.usAqi}
            europeanAqi={airQualityData.europeanAqi}
            locationName={currentLocation.name}
          />

          {/* 3. AI-Generated Daily Insight Section */}
          <AIDailyInsight
            insight={airQualityData.dailyInsight}
            locationName={currentLocation.name}
          />

          {/* 4. Pollutants Grid Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  Pollutant Concentrations & CPCB Sub-indices
                </h3>
                <p className="text-xs text-slate-400">
                  Individual sub-indices evaluated against Indian National Air Quality Index breakpoints
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:block">
                Dominant: {airQualityData.current.dominantPollutantName}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {airQualityData.current.breakdown.map((pollutant) => (
                <PollutantCard
                  key={pollutant.pollutant}
                  item={pollutant}
                  isDominant={pollutant.pollutant === airQualityData.current.dominantPollutant}
                />
              ))}
            </div>
          </div>

          {/* 5. 24-Hour Forecast & Exposure Charts */}
          <ForecastChart hourly={airQualityData.hourly} />

          {/* 6. Regulatory & Atmospheric Provenance Callout */}
          <div className="p-4 rounded-xl bg-[#101923] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-3">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                Derived from Open-Meteo European CAMS & ECMWF boundary layer chemistry models.
              </span>
            </div>
            <a
              href="https://cpcb.nic.in/National-Air-Quality-Index/"
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
            >
              <span>CPCB Technical Manual</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </>
      ) : null}
    </div>
  );
};
