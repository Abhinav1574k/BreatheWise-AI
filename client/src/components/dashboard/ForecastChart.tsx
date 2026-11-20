import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  Legend 
} from 'recharts';
import { HourlyForecastPoint } from '../../types';
import { Calendar, Activity, Wind } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ForecastChartProps {
  hourly: HourlyForecastPoint[];
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ hourly }) => {
  const { isDarkMode } = useApp();
  const [activeTab, setActiveTab] = useState<'aqi' | 'particulates' | 'gases'>('aqi');

  const gridStroke = isDarkMode ? '#172330' : '#DCE5EE';
  const axisStroke = isDarkMode ? '#64748B' : '#526174';

  if (!hourly || hourly.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 text-center text-slate-400 text-sm">
        No hourly forecast data available for this location.
      </div>
    );
  }

  // Format data for Recharts
  const chartData = hourly.slice(0, 24).map((pt) => {
    const d = new Date(pt.time);
    const timeLabel = d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
    return {
      time: timeLabel,
      fullTime: pt.time,
      aqi: pt.aqi,
      pm2_5: pt.pm2_5,
      pm10: pt.pm10,
      ozone: pt.ozone,
      no2: pt.nitrogen_dioxide,
      category: pt.category,
      optimal: pt.optimalActivity,
      rating: pt.activityRating,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 bg-[#101923]/95 border border-white/15 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-1.5 min-w-[180px]">
          <p className="font-semibold text-slate-200 border-b border-white/10 pb-1 flex items-center justify-between">
            <span>{label}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${
              data.optimal ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
            }`}>
              {data.rating}
            </span>
          </p>
          <div className="space-y-1 pt-1">
            <p className="flex justify-between">
              <span className="text-slate-400">Modelled AQI:</span>
              <span className="font-mono font-bold text-emerald-400">{data.aqi} ({data.category})</span>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-400">PM2.5:</span>
              <span className="font-mono text-slate-200">{data.pm2_5} µg/m³</span>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-400">PM10:</span>
              <span className="font-mono text-slate-200">{data.pm10} µg/m³</span>
            </p>
            {activeTab === 'gases' && (
              <>
                <p className="flex justify-between">
                  <span className="text-slate-400">NO₂:</span>
                  <span className="font-mono text-slate-200">{data.no2} µg/m³</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-400">O₃:</span>
                  <span className="font-mono text-slate-200">{data.ozone} µg/m³</span>
                </p>
              </>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
      {/* Title & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-slate-100">
              24-Hour Atmospheric Forecast & Exposure Curve
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hourly diurnal atmospheric model predictions (Open-Meteo CAMS ECMWF)
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center p-1 rounded-xl bg-[#080D14] border border-white/5 text-xs">
          <button
            onClick={() => setActiveTab('aqi')}
            className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
              activeTab === 'aqi'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AQI Trend
          </button>
          <button
            onClick={() => setActiveTab('particulates')}
            className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
              activeTab === 'particulates'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            PM2.5 vs PM10
          </button>
          <button
            onClick={() => setActiveTab('gases')}
            className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
              activeTab === 'gases'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            NO₂ & Ozone
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 sm:h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'aqi' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="aqiColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
              <YAxis stroke={axisStroke} fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="aqi"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#aqiColor)"
                name="Indian AQI"
              />
            </AreaChart>
          ) : activeTab === 'particulates' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="pm25Color" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="pm10Color" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
              <YAxis stroke={axisStroke} fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="pm2_5"
                stroke="#EF4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#pm25Color)"
                name="PM2.5 (µg/m³)"
              />
              <Area
                type="monotone"
                dataKey="pm10"
                stroke="#38BDF8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#pm10Color)"
                name="PM10 (µg/m³)"
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
              <YAxis stroke={axisStroke} fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="no2" fill="#F59E0B" name="NO₂ (µg/m³)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ozone" fill="#38BDF8" name="Ozone (µg/m³)" radius={[4, 4, 0, 0]} />
              <Legend verticalAlign="top" height={36} iconType="circle" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Highlights bar */}
      <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center space-x-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Optimal Outdoor Hours
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Elevated Inversion Window
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          X-axis in local standard time
        </span>
      </div>
    </div>
  );
};
