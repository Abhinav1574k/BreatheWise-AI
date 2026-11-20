import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { searchLocations, getPresetLocations } from '../../services/api';
import { LocationItem } from '../../types';
import { Search, MapPin, Navigation, X, Loader2, Globe } from 'lucide-react';

export const LocationModal: React.FC = () => {
  const { isLocationModalOpen, setIsLocationModalOpen, changeLocation, useCurrentDeviceLocation, currentLocation } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [presets, setPresets] = useState<LocationItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (isLocationModalOpen) {
      getPresetLocations()
        .then(setPresets)
        .catch(() => {});
    }
  }, [isLocationModalOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await searchLocations(query);
        setResults(data);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isLocationModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl bg-[#101923] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-100 font-semibold">
            <Globe className="w-5 h-5 text-emerald-400" />
            <span>Select Environmental Station & Location</span>
          </div>
          <button
            onClick={() => setIsLocationModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="p-4 border-b border-white/5 bg-[#080D14]/50">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Indian city, district, or global metro..."
              className="w-full bg-[#172330] border border-white/10 rounded-xl pl-11 pr-10 py-3 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all"
            />
            {isSearching && (
              <Loader2 className="absolute right-3.5 top-3.5 w-5 h-5 text-emerald-400 animate-spin" />
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <button
              onClick={() => {
                useCurrentDeviceLocation();
                setIsLocationModalOpen(false);
              }}
              className="flex items-center space-x-2 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors py-1.5 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Use Current Device GPS</span>
            </button>
            <span className="text-xs text-slate-500">Current: {currentLocation.name}</span>
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {query.trim().length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Search Results</p>
              {results.length === 0 && !isSearching ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  No cities found for "{query}". Try a broader district name or coordinate.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {results.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => changeLocation(loc)}
                      className="w-full text-left p-3 rounded-xl hover:bg-[#172330] border border-transparent hover:border-white/5 transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-200 group-hover:text-emerald-400 transition-colors">
                            {loc.name}
                          </p>
                          <p className="text-xs text-slate-400 line-clamp-1">{loc.displayName}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-slate-500">
                        {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                Popular Urban Centres (Indian & Global)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {presets.map((preset) => {
                  const isSelected = preset.name === currentLocation.name;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => changeLocation(preset)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold shadow-glow-primary'
                          : 'border-white/5 bg-[#172330]/50 hover:bg-[#172330] text-slate-300 hover:border-white/10'
                      }`}
                    >
                      <span className="font-medium text-sm text-slate-100">{preset.name}</span>
                      <span className="text-[11px] text-slate-400 mt-1">{preset.country}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-[#080D14] border-t border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Powered by OpenStreetMap & Nominatim Geocoding</span>
          <span>Open-Meteo Atmospheric Models</span>
        </div>
      </div>
    </div>
  );
};
