import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getImpactSummary, logActivity } from '../services/api';
import { ImpactSummary } from '../types';
import { 
  Leaf, 
  Bike, 
  Bus, 
  Footprints, 
  Car, 
  Laptop, 
  TreePine, 
  Zap, 
  Plus, 
  CheckCircle2, 
  Award, 
  ShieldCheck, 
  Info,
  TrendingUp,
  BarChart2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

export const ImpactPage: React.FC = () => {
  const { addToast } = useApp();
  const [summary, setSummary] = useState<ImpactSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Activity logging state
  const [selectedActivity, setSelectedActivity] = useState<string>('public_transit');
  const [quantity, setQuantity] = useState<number>(10);
  const [notes, setNotes] = useState<string>('');
  const [isLogging, setIsLogging] = useState<boolean>(false);

  const fetchSummary = async () => {
    try {
      const data = await getImpactSummary();
      setSummary(data);
    } catch (e: any) {
      console.error('Failed to load impact summary:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      addToast('Please enter a positive quantity.', 'error');
      return;
    }

    setIsLogging(true);
    try {
      await logActivity(selectedActivity, quantity, notes);
      addToast('Sustainable action recorded in your climate ledger!', 'success');
      setNotes('');
      await fetchSummary();
    } catch (err: any) {
      addToast('Failed to log activity.', 'error');
    } finally {
      setIsLogging(false);
    }
  };

  const activityOptions = [
    { type: 'public_transit', label: 'Public Transit (Metro/Bus)', unit: 'km', defaultQty: 12, icon: Bus },
    { type: 'cycling', label: 'Cycling instead of Driving', unit: 'km', defaultQty: 5, icon: Bike },
    { type: 'walking', label: 'Walking instead of Driving', unit: 'km', defaultQty: 2, icon: Footprints },
    { type: 'carpooling', label: 'Carpooling Commute', unit: 'km', defaultQty: 15, icon: Car },
    { type: 'remote_work', label: 'Work from Home Day', unit: 'day', defaultQty: 1, icon: Laptop },
    { type: 'tree_planted', label: 'Planted Urban Sapling', unit: 'tree', defaultQty: 1, icon: TreePine },
    { type: 'energy_conservation', label: 'Electricity Conserved', unit: 'kWh', defaultQty: 5, icon: Zap },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            <span>Personal Climate & Decarbonization Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Eco Impact Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Measure avoided greenhouse gas emissions from your sustainable urban mobility and household decisions.
          </p>
        </div>
      </div>

      {/* Critical Scientific Distinction Callout */}
      <div className="p-4 rounded-xl bg-[#172330]/60 border border-white/10 flex items-start space-x-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-200">
            Scientific Distinction: Personal Carbon Mitigation vs. Local Ambient AQI
          </p>
          <p className="text-slate-400 leading-relaxed">
            Avoided greenhouse gas emissions (g CO₂e) measured here reflect your personal contribution toward urban decarbonization. In adherence to atmospheric science principles, individual vehicle avoidance does not directly equate to a measurable single-day reduction in regional ambient air quality (AQI), which is governed by macro-scale regional emissions, topography, and meteorological dispersal.
          </p>
        </div>
      </div>

      {/* Top 3 High-Impact Metrics */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101923] to-[#172330] border border-emerald-500/30 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Total CO₂e Avoided
              </span>
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-extrabold font-mono text-white">
                {summary.totalCo2SavedKg}
              </span>
              <span className="text-sm font-semibold text-slate-400">kg CO₂e</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Equivalent to keeping a standard car off the road for {Math.round(summary.totalCo2SavedKg / 0.17)} km.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101923] to-[#172330] border border-white/10 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                Tree Absorption Equivalent
              </span>
              <TreePine className="w-5 h-5 text-sky-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-extrabold font-mono text-white">
                {summary.totalEquivalentTrees}
              </span>
              <span className="text-sm font-semibold text-slate-400">mature trees</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Based on USDA annual sequestration rate of 21.8 kg CO₂ per mature tree.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101923] to-[#172330] border border-white/10 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                Sustainable Actions Logged
              </span>
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-extrabold font-mono text-white">
                {summary.totalActivitiesCount}
              </span>
              <span className="text-sm font-semibold text-slate-400">actions</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Persisted in MongoDB climate ledger with transparent benchmark factors.
            </p>
          </div>
        </div>
      )}

      {/* Grid: Log Action Form (Left 5) + 7-Day Trend Chart (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Log Sustainable Action */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-5">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-400" />
              Record a Sustainable Mobility Action
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select an action to calculate its avoided emissions
            </p>
          </div>

          <form onSubmit={handleLogActivity} className="space-y-4 text-xs">
            <div className="space-y-2">
              <label className="text-slate-300 font-medium">Activity Category</label>
              <div className="grid grid-cols-1 gap-2">
                {activityOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = selectedActivity === opt.type;
                  return (
                    <button
                      type="button"
                      key={opt.type}
                      onClick={() => {
                        setSelectedActivity(opt.type);
                        setQuantity(opt.defaultQty);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 shadow-sm'
                          : 'border-white/5 bg-[#172330]/40 text-slate-300 hover:bg-[#172330]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4 text-emerald-400" />
                        <span className="font-medium text-xs">{opt.label}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">({opt.unit})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">
                Distance / Quantity ({activityOptions.find((a) => a.type === selectedActivity)?.unit})
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                required
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 font-mono text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g., Metro commute from Dwarka to Connaught Place"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLogging}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-glow-primary flex items-center justify-center gap-2"
            >
              <Leaf className="w-4 h-4" />
              <span>Log Action & Calculate CO₂e Saved</span>
            </button>
          </form>
        </div>

        {/* Right: 7-Day Trend Chart & Activity Distribution */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  7-Day Decarbonization Trend
                </h3>
                <p className="text-xs text-slate-400">
                  Daily kg CO₂e avoided through conscious transit choices
                </p>
              </div>
            </div>

            {summary?.weeklyTrend ? (
              <div className="h-60 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#172330" vertical={false} />
                    <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="p-3 bg-[#101923] border border-white/15 rounded-xl shadow-2xl text-xs space-y-1">
                              <p className="font-bold text-slate-200">{label}</p>
                              <p className="text-emerald-400 font-mono">
                                {payload[0].value} kg CO₂e saved
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="co2SavedKg" fill="#10B981" radius={[6, 6, 0, 0]} name="kg CO₂e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </div>

          {/* Sustainability Milestones Badges */}
          <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Sustainability Milestones & Badges
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {summary?.milestones.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-center space-y-1.5 transition-all ${
                    m.achieved
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 shadow-glow-primary'
                      : 'border-white/5 bg-[#172330]/30 text-slate-500 opacity-60'
                  }`}
                >
                  <Award className={`w-5 h-5 mx-auto ${m.achieved ? 'text-emerald-400' : 'text-slate-600'}`} />
                  <p className="text-[11px] font-bold line-clamp-1">{m.title}</p>
                  <span className="text-[10px] font-mono block">
                    {m.achieved ? 'Unlocked' : `${m.targetKg}kg Goal`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Transparent Benchmark Calculations Reference */}
      {summary?.calculationAssumptions && (
        <div className="p-5 rounded-2xl bg-[#101923] border border-white/5 space-y-3 text-xs text-slate-400">
          <span className="font-semibold text-slate-300 block uppercase tracking-wider text-[11px]">
            Documented Emission Factors & Benchmark References
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
            <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
              <span className="text-slate-300 block font-medium">Passenger Car Baseline</span>
              <span className="text-slate-400">{summary.calculationAssumptions.baselineCarFactor}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
              <span className="text-slate-300 block font-medium">Electric Metro Grid Intensity</span>
              <span className="text-slate-400">{summary.calculationAssumptions.metroFactor}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
              <span className="text-slate-300 block font-medium">Urban Bus Transit</span>
              <span className="text-slate-400">{summary.calculationAssumptions.busFactor}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
              <span className="text-slate-300 block font-medium">Annual Tree Sequestration</span>
              <span className="text-slate-400">{summary.calculationAssumptions.treeAbsorptionAnnual}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
