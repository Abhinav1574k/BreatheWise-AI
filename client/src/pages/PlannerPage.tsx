import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateDailyPlan } from '../services/api';
import { PlannerResult, ScheduleItem } from '../types';
import { 
  CalendarClock, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Sparkles, 
  Edit3,
  Sliders
} from 'lucide-react';
import { AQIBadge } from '../components/ui/AQIBadge';

export const PlannerPage: React.FC = () => {
  const { currentLocation, airQualityData, userPreferences } = useApp();

  // User input schedule parameters
  const [wakeTime, setWakeTime] = useState('06:30');
  const [commuteStartTime, setCommuteStartTime] = useState('08:30');
  const [returnCommuteTime, setReturnCommuteTime] = useState('18:00');
  const [exercisePreference, setExercisePreference] = useState<'morning' | 'afternoon' | 'evening' | 'none'>('morning');
  const [activityType, setActivityType] = useState<'running' | 'cycling' | 'walking' | 'gym' | 'rest'>('running');

  const [planResult, setPlanResult] = useState<PlannerResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customSchedule, setCustomSchedule] = useState<ScheduleItem[]>([]);

  const fetchPlan = async () => {
    setIsGenerating(true);
    try {
      const result = await generateDailyPlan({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        locationName: currentLocation.name,
        wakeTime,
        commuteStartTime,
        returnCommuteTime,
        exercisePreference,
        activityType,
        sensitivity: userPreferences.sensitivity,
      });
      setPlanResult(result);
      setCustomSchedule(result.schedule);
    } catch (err) {
      console.error('Plan generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, [currentLocation.name]);

  const handleRemoveItem = (id: string) => {
    setCustomSchedule((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddSlot = () => {
    const newItem: ScheduleItem = {
      id: `custom-${Date.now()}`,
      timeSlot: '04:00 PM – 05:00 PM',
      title: 'Custom Outdoor Task / Errand',
      activityType: 'custom',
      status: 'safe',
      predictedAqi: airQualityData?.current.aqi || 120,
      category: airQualityData?.current.category || 'Moderate',
      pm2_5: 45,
      recommendation: 'Check real-time conditions before departing.',
      rationale: 'User added slot. Atmospheric conditions subject to afternoon thermal boundary mixing.',
      actionableChecklist: ['Wear sunglasses and stay hydrated', 'Avoid high congestion corridors'],
    };
    setCustomSchedule((prev) => [...prev, newItem]);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <CalendarClock className="w-3.5 h-3.5 text-emerald-400" />
            <span>24-Hour Exposure Optimization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Smart Day Planner
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronizes your daily schedule with diurnal boundary-layer atmospheric dispersion curves.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-1 rounded-xl bg-[#101923] border border-white/10 text-slate-300 font-mono">
            {currentLocation.name}
          </span>
          <button
            onClick={fetchPlan}
            disabled={isGenerating}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-glow-primary flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>Recalculate Schedule</span>
          </button>
        </div>
      </div>

      {/* Input Parameters Form Card */}
      <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-slate-200 border-b border-white/5 pb-3">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span>Your Schedule & Preferences</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-xs">
          {/* Wake up */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Wake-up Time</label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Morning Commute */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Morning Commute</label>
            <input
              type="time"
              value={commuteStartTime}
              onChange={(e) => setCommuteStartTime(e.target.value)}
              className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Evening Return Commute */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Evening Commute</label>
            <input
              type="time"
              value={returnCommuteTime}
              onChange={(e) => setReturnCommuteTime(e.target.value)}
              className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Exercise Window */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Exercise Timing</label>
            <select
              value={exercisePreference}
              onChange={(e) => setExercisePreference(e.target.value as any)}
              className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="morning">Morning (06:00 - 08:00)</option>
              <option value="afternoon">Afternoon (14:00 - 16:00)</option>
              <option value="evening">Evening (18:30 - 20:30)</option>
              <option value="none">Rest / No workout today</option>
            </select>
          </div>

          {/* Activity Type */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Workout Activity</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as any)}
              className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="running">Outdoor Running</option>
              <option value="cycling">Outdoor Cycling</option>
              <option value="walking">Brisk Walking</option>
              <option value="gym">Indoor Gym / Fitness</option>
              <option value="rest">Recovery / Rest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Generated Schedule Timeline */}
      {isGenerating ? (
        <div className="p-12 text-center text-slate-400 text-sm space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
          <p>Analyzing 24-hour diurnal pollutant curves and building exposure timeline...</p>
        </div>
      ) : planResult ? (
        <div className="space-y-6">
          
          {/* Executive Rating Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#101923] to-[#172330] border border-white/10 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-emerald-400 font-semibold tracking-wider uppercase">
                Exposure Outlook: {planResult.overallRating}
              </span>
              <h3 className="text-lg font-bold text-white">
                Daily Guidance for {planResult.locationName} ({planResult.generatedDate})
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                {planResult.summary}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="p-3 rounded-xl bg-[#080D14]/70 border border-white/5 text-xs">
                <span className="text-slate-400 block text-[11px]">Best Exercise Window</span>
                <span className="font-bold text-emerald-400 font-mono">{planResult.bestExerciseWindow}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#080D14]/70 border border-white/5 text-xs">
                <span className="text-slate-400 block text-[11px]">Safest Commute Window</span>
                <span className="font-bold text-sky-400 font-mono">{planResult.safestCommuteWindow}</span>
              </div>
            </div>
          </div>

          {/* Timeline Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                Optimized Daily Timeline
              </h3>
              <button
                onClick={handleAddSlot}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-semibold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Slot</span>
              </button>
            </div>

            <div className="space-y-3">
              {customSchedule.map((item, idx) => {
                const isSafe = item.status === 'safe';
                const isCaution = item.status === 'caution';
                return (
                  <div
                    key={item.id}
                    className={`p-5 rounded-2xl bg-[#101923] border transition-all ${
                      isSafe 
                        ? 'border-emerald-500/30' 
                        : isCaution 
                        ? 'border-amber-500/30' 
                        : 'border-rose-500/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5">
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-mono font-bold text-slate-100 px-2.5 py-1 rounded-lg bg-[#172330] border border-white/5">
                          {item.timeSlot}
                        </span>
                        <h4 className="text-sm font-bold text-slate-200">
                          {item.title}
                        </h4>
                      </div>

                      <div className="flex items-center space-x-2">
                        <AQIBadge category={item.category} aqi={item.predictedAqi} size="sm" />
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Remove Slot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-3 text-xs">
                      <div className="md:col-span-8 space-y-2">
                        <p className="text-slate-200 font-medium">
                          {item.recommendation}
                        </p>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          <strong className="text-slate-300">Why this timing: </strong>
                          {item.rationale}
                        </p>
                      </div>

                      <div className="md:col-span-4 p-3 rounded-xl bg-[#080D14]/60 border border-white/5 space-y-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                          Checklist:
                        </span>
                        {item.actionableChecklist.map((check, i) => (
                          <div key={i} className="flex items-start space-x-2 text-[11px] text-slate-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span>{check}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
