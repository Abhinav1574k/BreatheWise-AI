import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  User, 
  Heart, 
  Bell, 
  Moon, 
  Sun, 
  Trash2, 
  Save, 
  ShieldCheck, 
  CheckCircle2, 
  Download 
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { 
    userPreferences, 
    saveUserPreferences, 
    isDarkMode, 
    toggleTheme, 
    currentLocation, 
    addToast 
  } = useApp();

  const [sensitivity, setSensitivity] = useState(userPreferences.sensitivity || 'none');
  const [exerciseTime, setExerciseTime] = useState(userPreferences.preferredExerciseTime || 'morning');
  const [commuteMode, setCommuteMode] = useState(userPreferences.commuteMode || 'public_transit');
  const [hasChildren, setHasChildren] = useState(userPreferences.householdProfile?.hasChildren || false);
  const [hasElderly, setHasElderly] = useState(userPreferences.householdProfile?.hasElderly || false);
  const [hasPets, setHasPets] = useState(userPreferences.householdProfile?.hasPets || false);
  const [highAlert, setHighAlert] = useState(userPreferences.notificationSettings?.highPollutionAlert ?? true);
  const [dailyBrief, setDailyBrief] = useState(userPreferences.notificationSettings?.dailyMorningBrief ?? true);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveUserPreferences({
        sensitivity: sensitivity as any,
        preferredExerciseTime: exerciseTime as any,
        commuteMode: commuteMode as any,
        householdProfile: {
          hasChildren,
          hasElderly,
          hasPets,
        },
        notificationSettings: {
          highPollutionAlert: highAlert,
          dailyMorningBrief: dailyBrief,
          thresholdAqi: 200,
        },
      });
    } catch {
      addToast('Error saving settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = () => {
    const dataToExport = {
      app: 'BreatheWise AI',
      exportDate: new Date().toISOString(),
      location: currentLocation,
      preferences: userPreferences,
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `breathewise-profile-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    addToast('Preferences exported to JSON.', 'success');
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to reset all stored preferences?')) {
      localStorage.removeItem('bw_prefs');
      localStorage.removeItem('bw_location');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Settings className="w-3.5 h-3.5 text-emerald-400" />
            <span>User Profile & Personalization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Preferences & Settings
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Customize vulnerability risk profiles, commute preferences, and visual display theme.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Profile Card */}
        <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
          <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
            <User className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Identity & Guest Mode</h3>
              <p className="text-xs text-slate-400">No mandatory account registration required. Zero intrusive tracking.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Display Name</label>
              <input
                type="text"
                defaultValue="Eco Citizen"
                className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Default Location</label>
              <input
                type="text"
                disabled
                value={`${currentLocation.name}, ${currentLocation.country || 'India'}`}
                className="w-full bg-[#172330]/50 border border-white/5 rounded-xl px-3 py-2 text-slate-400 font-mono cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Health Vulnerability Risk Profile */}
        <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
          <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
            <Heart className="w-5 h-5 text-rose-400" />
            <div>
              <h3 className="text-base font-bold text-white">Respiratory Health & Sensitivity</h3>
              <p className="text-xs text-slate-400">
                Injected into Gemini AI prompts to customize thresholds and precautions.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="text-slate-300 font-medium">Personal Vulnerability Tier</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'none', title: 'General Citizen', desc: 'Standard healthy adult lung baseline' },
                { id: 'asthma_allergies', title: 'Asthma / Bronchial', desc: 'Sensitized airways, prone to spasms' },
                { id: 'athlete', title: 'High-Ventilation Athlete', desc: 'High minute-ventilation exercise demands' },
                { id: 'children', title: 'Parent of Young Children', desc: 'Developing respiratory alveolar systems' },
                { id: 'elderly', title: 'Senior Citizen (65+)', desc: 'Cardiopulmonary susceptibility' },
                { id: 'outdoor_worker', title: 'Outdoor Worker', desc: 'Prolonged 8+ hour ambient road exposure' },
              ].map((tier) => (
                <button
                  type="button"
                  key={tier.id}
                  onClick={() => setSensitivity(tier.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    sensitivity === tier.id
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 shadow-sm'
                      : 'border-white/5 bg-[#172330]/40 text-slate-400 hover:text-slate-200 hover:bg-[#172330]'
                  }`}
                >
                  <p className="font-bold text-slate-100">{tier.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{tier.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Household checkboxes */}
          <div className="pt-2 border-t border-white/5 space-y-2 text-xs">
            <span className="font-semibold text-slate-300 block">Household Composition</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-[#172330]/40 border border-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasChildren}
                  onChange={(e) => setHasChildren(e.target.checked)}
                  className="rounded bg-[#080D14] border-white/20 text-emerald-500 focus:ring-0 w-4 h-4"
                />
                <span className="text-slate-300">Infants or Young Kids</span>
              </label>

              <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-[#172330]/40 border border-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasElderly}
                  onChange={(e) => setHasElderly(e.target.checked)}
                  className="rounded bg-[#080D14] border-white/20 text-emerald-500 focus:ring-0 w-4 h-4"
                />
                <span className="text-slate-300">Elderly Family Members</span>
              </label>

              <label className="flex items-center space-x-2.5 p-3 rounded-xl bg-[#172330]/40 border border-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="rounded bg-[#080D14] border-white/20 text-emerald-500 focus:ring-0 w-4 h-4"
                />
                <span className="text-slate-300">Household Pets</span>
              </label>
            </div>
          </div>
        </div>

        {/* Mobility & Commute Habits */}
        <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4 text-xs">
          <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
            <ShieldCheck className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-white">Daily Mobility & Routine</h3>
              <p className="text-xs text-slate-400">Used by Smart Day Planner to map daily activity slots.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Primary Transit Mode</label>
              <select
                value={commuteMode}
                onChange={(e) => setCommuteMode(e.target.value as any)}
                className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="public_transit">Public Metro & Bus</option>
                <option value="cycling">Bicycle / Active Commute</option>
                <option value="walking">Pedestrian Walking</option>
                <option value="two_wheeler">Two-Wheeler / Motorcycle</option>
                <option value="car">Personal Car (AC Recirculation)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Preferred Exercise Time</label>
              <select
                value={exerciseTime}
                onChange={(e) => setExerciseTime(e.target.value as any)}
                className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="morning">Morning (06:00 - 08:30)</option>
                <option value="afternoon">Afternoon (12:00 - 15:00)</option>
                <option value="evening">Evening (18:00 - 20:30)</option>
                <option value="flexible">Flexible / Any Optimal Window</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification & Advisory Alerts */}
        <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4 text-xs">
          <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
            <Bell className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Alerts & Notification Thresholds</h3>
              <p className="text-xs text-slate-400">Configure real-time air quality event alerts and daily briefings.</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#172330]/40 border border-white/5 cursor-pointer hover:bg-[#172330]/60 transition-colors">
              <div>
                <span className="font-semibold text-slate-200 block text-sm">Severe Pollution Surge Alert</span>
                <span className="text-[11px] text-slate-400">Receive warning notifications when ambient Modelled AQI crosses Poor / Severe (&gt; 200)</span>
              </div>
              <input
                type="checkbox"
                checked={highAlert}
                onChange={(e) => setHighAlert(e.target.checked)}
                className="rounded bg-[#080D14] border-white/20 text-emerald-500 focus:ring-0 w-4 h-4 ml-3"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#172330]/40 border border-white/5 cursor-pointer hover:bg-[#172330]/60 transition-colors">
              <div>
                <span className="font-semibold text-slate-200 block text-sm">Daily Morning Meteorological Brief</span>
                <span className="text-[11px] text-slate-400">Synthesize morning boundary layer forecast and optimal workout hour at 07:00 AM</span>
              </div>
              <input
                type="checkbox"
                checked={dailyBrief}
                onChange={(e) => setDailyBrief(e.target.checked)}
                className="rounded bg-[#080D14] border-white/20 text-emerald-500 focus:ring-0 w-4 h-4 ml-3"
              />
            </label>
          </div>
        </div>

        {/* Display Theme */}
        <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <h4 className="font-bold text-white text-sm">Visual Theme</h4>
            <p className="text-slate-400">Switch between deep dark palette and high-contrast light mode.</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#172330] border border-white/10 hover:border-emerald-500/40 text-slate-200 transition-all font-medium"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
            <span>{isDarkMode ? 'Dark Mode Active' : 'Light Mode Active'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleExportData}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#101923] border border-white/10 text-slate-300 hover:text-white text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleClearData}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 text-xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-glow-primary flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
