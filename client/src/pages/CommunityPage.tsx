import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  getCommunityInsights, 
  getCommunityReports, 
  createCommunityReport, 
  upvoteCommunityReport 
} from '../services/api';
import { CommunityReport } from '../types';
import { 
  Users, 
  AlertTriangle, 
  ThumbsUp, 
  Plus, 
  CheckCircle2, 
  X, 
  Flame, 
  Truck, 
  Building2, 
  Award, 
  BookOpen, 
  ShieldCheck, 
  Send 
} from 'lucide-react';

export const CommunityPage: React.FC = () => {
  const { currentLocation, addToast } = useApp();

  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [insights, setInsights] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form inputs
  const [title, setTitle] = useState('');
  const [pollutionType, setPollutionType] = useState<'dust_construction' | 'garbage_burning' | 'crop_burning' | 'industrial_smoke' | 'vehicle_idling' | 'odor_chemical'>('dust_construction');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState(currentLocation.name);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [reporterAlias, setReporterAlias] = useState('');

  useEffect(() => {
    getCommunityInsights().then(setInsights).catch(console.error);
    getCommunityReports().then(setReports).catch(console.error);
  }, []);

  const handleUpvote = async (id: string) => {
    try {
      const updated = await upvoteCommunityReport(id);
      setReports((prev) => prev.map((r) => (r._id === id ? updated : r)));
      addToast('Report upvoted. Helps prioritize civic municipal review.', 'success');
    } catch (e: any) {
      addToast('Failed to upvote report.', 'error');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      addToast('Title and description are required.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createCommunityReport({
        title,
        pollutionType,
        description,
        locationName: locationName || currentLocation.name,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        severity,
        reporterAlias: reporterAlias.trim() || 'Concerned Citizen',
      });
      setReports((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      addToast('Citizen report logged. Pending community validation.', 'success');
    } catch (err: any) {
      addToast('Error submitting report.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPollutionTypeBadge = (type: string) => {
    switch (type) {
      case 'garbage_burning':
        return { label: 'Waste Burning', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' };
      case 'dust_construction':
        return { label: 'Construction Dust', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
      case 'industrial_smoke':
        return { label: 'Industrial Emission', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
      case 'vehicle_idling':
        return { label: 'Vehicle Idling', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' };
      default:
        return { label: 'Local Smog Event', color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' };
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Civic Environmental Action</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Community Insights & Reporting
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Crowdsourced pollution incident reporting, collective municipal challenges, and educational guides.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-glow-primary self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Report Pollution Incident</span>
        </button>
      </div>

      {/* Community Metric Stats */}
      {insights?.communityStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-[#101923] border border-white/5">
            <span className="text-slate-400 block text-[11px]">Active Eco-Citizens</span>
            <span className="text-2xl font-bold font-mono text-white mt-1 block">
              {insights.communityStats.activeCitizens}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101923] border border-white/5">
            <span className="text-slate-400 block text-[11px]">Reports Filed (30d)</span>
            <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">
              {insights.communityStats.reportsFiledThisMonth}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101923] border border-white/5">
            <span className="text-slate-400 block text-[11px]">Verified Smog Hotspots</span>
            <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">
              {insights.communityStats.verifiedHotspots}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101923] border border-white/5">
            <span className="text-slate-400 block text-[11px]">Collective CO₂ Saved</span>
            <span className="text-2xl font-bold font-mono text-sky-400 mt-1 block">
              {insights.communityStats.collectiveCo2SavedKg.toLocaleString()} kg
            </span>
          </div>
        </div>
      )}

      {/* Active Community Challenges */}
      {insights?.challenges && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            Active Community Action Challenges
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.challenges.map((chal: any) => {
              const progressPct = Math.round((chal.currentCo2AvoidedKg / chal.targetCo2AvoidedKg) * 100);
              return (
                <div key={chal.id} className="p-5 rounded-2xl bg-[#101923] border border-white/10 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        {chal.daysLeft} days left
                      </span>
                      <span className="text-slate-400 text-[11px]">{chal.participants} Participants</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{chal.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{chal.description}</p>
                  </div>

                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>{chal.currentCo2AvoidedKg} / {chal.targetCo2AvoidedKg} kg CO₂</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#172330] overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Citizen Reports Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Citizen Pollution Reports
            </h3>
            <p className="text-xs text-slate-400">
              User-submitted reports. Flagged as *citizen-reported* until independently corroborated by municipal sensors.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono">{reports.length} Reports</span>
        </div>

        <div className="space-y-3">
          {reports.map((report) => {
            const badge = getPollutionTypeBadge(report.pollutionType);
            return (
              <div
                key={report._id}
                className="p-5 rounded-2xl bg-[#101923] border border-white/10 hover:border-white/15 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-semibold ${badge.color}`}>
                      {badge.label}
                    </span>
                    <h4 className="text-sm font-bold text-slate-100">{report.title}</h4>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-mono">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">
                      {report.status.replace('_', ' ').toUpperCase()}
                    </span>
                    <span>•</span>
                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {report.description}
                </p>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center space-x-3">
                    <span>Location: <strong className="text-slate-200">{report.locationName}</strong></span>
                    <span>Reported by: <span className="text-slate-300">{report.reporterAlias}</span></span>
                  </div>

                  <button
                    onClick={() => handleUpvote(report._id)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#172330] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-400 text-xs transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Corroborate ({report.upvotes})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Citizen Report Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-lg bg-[#101923] border border-white/10 rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-emerald-400" />
                Report Local Pollution Incident
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Incident Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Uncovered Debris Burning on Main Bypass"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-medium">Pollution Source Type</label>
                  <select
                    value={pollutionType}
                    onChange={(e) => setPollutionType(e.target.value as any)}
                    className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="dust_construction">Construction Dust</option>
                    <option value="garbage_burning">Garbage / Leaf Burning</option>
                    <option value="crop_burning">Biomass / Crop Resumes</option>
                    <option value="industrial_smoke">Factory / Industrial Chimney</option>
                    <option value="vehicle_idling">Heavy Diesel Idling</option>
                    <option value="odor_chemical">Chemical Odor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-medium">Observed Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="low">Low (Localized Haze)</option>
                    <option value="medium">Medium (Moderate Plume)</option>
                    <option value="high">High (Severe Dense Smoke)</option>
                    <option value="critical">Critical (Immediate Danger)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Specific Location / Landmark *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Sector 62 Crossing, near Metro Pillar 140"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Incident Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the emission source, duration, and proximity to pedestrians or residential complexes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Your Alias (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., EcoResident44"
                  value={reporterAlias}
                  onChange={(e) => setReporterAlias(e.target.value)}
                  className="w-full bg-[#172330] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#080D14] border border-white/5 text-[11px] text-slate-400">
                Notice: All citizen submissions will display a *citizen-reported* badge and require community corroboration before civic escalation.
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold transition-all shadow-glow-primary flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
