import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  AirQualityPayload, 
  LocationItem, 
  UserPreferences 
} from '../types';
import { 
  fetchAirQuality, 
  getUserPreferences, 
  updateUserPreferences,
  reverseGeocode
} from '../services/api';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentLocation: LocationItem;
  changeLocation: (location: LocationItem) => void;
  useCurrentDeviceLocation: () => Promise<void>;
  airQualityData: AirQualityPayload | null;
  isLoading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  userPreferences: UserPreferences;
  saveUserPreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  isDarkMode: boolean;
  toggleTheme: () => void;
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (open: boolean) => void;
  toasts: ToastItem[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const DEFAULT_LOCATION: LocationItem = {
  id: 'delhi',
  name: 'New Delhi',
  displayName: 'New Delhi, Delhi, India',
  latitude: 28.6139,
  longitude: 77.2090,
  city: 'New Delhi',
  state: 'Delhi',
  country: 'India',
};

const DEFAULT_PREFERENCES: UserPreferences = {
  sensitivity: 'none',
  preferredExerciseTime: 'morning',
  commuteMode: 'public_transit',
  householdProfile: {
    hasChildren: false,
    hasElderly: false,
    hasPets: false,
  },
  notificationSettings: {
    highPollutionAlert: true,
    dailyMorningBrief: true,
    thresholdAqi: 200,
  },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('bw_theme');
    return saved ? saved === 'dark' : true; // Default dark mode
  });

  // Location state
  const [currentLocation, setCurrentLocation] = useState<LocationItem>(() => {
    try {
      const saved = localStorage.getItem('bw_location');
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const [airQualityData, setAirQualityData] = useState<AirQualityPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // User preferences
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem('bw_prefs');
      return saved ? JSON.parse(saved) : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  // Toast Helpers
  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Theme synchronization
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
      localStorage.setItem('bw_theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('bw_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      const root = document.documentElement;
      if (next) {
        root.classList.add('dark');
        root.classList.remove('light');
        localStorage.setItem('bw_theme', 'dark');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
        localStorage.setItem('bw_theme', 'light');
      }
      return next;
    });
  };

  // Fetch AQI Data
  const loadAQIData = useCallback(async (loc: LocationItem) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAirQuality(loc.latitude, loc.longitude, loc.name, loc.country, loc.state);
      setAirQualityData(data);
    } catch (err: any) {
      console.error('[AppContext] Failed to load AQI data:', err);
      setError(err.message || 'Unable to fetch air quality data');
      addToast('Could not reach atmospheric servers. Serving cached data.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  // Load preferences from backend on mount
  useEffect(() => {
    getUserPreferences()
      .then((prefs) => {
        if (prefs) {
          setUserPreferences(prefs);
          localStorage.setItem('bw_prefs', JSON.stringify(prefs));
        }
      })
      .catch((e) => console.warn('[AppContext] Could not fetch remote prefs:', e));
  }, []);

  // Sync current location
  useEffect(() => {
    loadAQIData(currentLocation);
  }, [currentLocation, loadAQIData]);

  const changeLocation = (loc: LocationItem) => {
    setCurrentLocation(loc);
    localStorage.setItem('bw_location', JSON.stringify(loc));
    setIsLocationModalOpen(false);
    addToast(`Location set to ${loc.name}`, 'success');
  };

  const useCurrentDeviceLocation = async () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    addToast('Detecting your GPS coordinates...', 'info');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const loc = await reverseGeocode(lat, lon);
          changeLocation(loc);
        } catch (e: any) {
          addToast('Could not resolve your coordinate address.', 'error');
        }
      },
      (err) => {
        let msg = 'Location permission denied.';
        if (err.code === err.POSITION_UNAVAILABLE) msg = 'Location information is unavailable.';
        if (err.code === err.TIMEOUT) msg = 'Location request timed out.';
        addToast(msg, 'error');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const refreshData = async () => {
    await loadAQIData(currentLocation);
    addToast('Air quality telemetry refreshed.', 'success');
  };

  const saveUserPreferences = async (prefs: Partial<UserPreferences>) => {
    const merged = { ...userPreferences, ...prefs };
    setUserPreferences(merged);
    localStorage.setItem('bw_prefs', JSON.stringify(merged));
    try {
      await updateUserPreferences(merged);
      addToast('Preferences saved successfully.', 'success');
    } catch {
      addToast('Preferences saved locally.', 'info');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentLocation,
        changeLocation,
        useCurrentDeviceLocation,
        airQualityData,
        isLoading,
        error,
        refreshData,
        userPreferences,
        saveUserPreferences,
        isDarkMode,
        toggleTheme,
        isLocationModalOpen,
        setIsLocationModalOpen,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
