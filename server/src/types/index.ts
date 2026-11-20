export type AQICategory = 
  | 'Good' 
  | 'Satisfactory' 
  | 'Moderate' 
  | 'Poor' 
  | 'Very Poor' 
  | 'Severe';

export interface PollutantValues {
  pm2_5?: number | null; // µg/m³
  pm10?: number | null; // µg/m³
  nitrogen_dioxide?: number | null; // µg/m³
  sulphur_dioxide?: number | null; // µg/m³
  carbon_monoxide?: number | null; // mg/m³
  ozone?: number | null; // µg/m³
  ammonia?: number | null; // µg/m³ (NH3)
  lead?: number | null; // µg/m³ (Pb)
}

export interface PollutantSubIndex {
  pollutant: string;
  name: string;
  value: number;
  unit: string;
  subIndex: number;
  category: AQICategory;
  color: string;
  averagingPeriod: '24-hour' | '8-hour';
}

export interface AQIResult {
  aqi: number;
  category: AQICategory;
  color: string;
  dominantPollutant: string;
  dominantPollutantName: string;
  standard: 'MODELLED_CPCB_NAQI' | 'CPCB_NAQI' | 'US_EPA';
  breakdown: PollutantSubIndex[];
  cpcbQualified: boolean;
  qualificationNote?: string;
  averagingBasis: string;
  dataFreshness: string;
  observedAt: string;
  dataSource: string;
  dataType: 'Model-Based Atmospheric Estimation' | 'Verified Ground Station' | 'Simulated';
  summary: string;
  healthAdvisory: string;
}

export interface HourlyForecastPoint {
  time: string;
  aqi: number;
  category: AQICategory;
  pm2_5: number;
  pm10: number;
  ozone: number;
  nitrogen_dioxide: number;
  optimalActivity: boolean;
  activityRating: 'Excellent' | 'Good' | 'Moderate' | 'Avoid';
}

export interface AirQualityPayload {
  location: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    state?: string;
  };
  current: AQIResult;
  usAqi?: number;
  europeanAqi?: number;
  hourly: HourlyForecastPoint[];
  dailyInsight: {
    summary: string;
    bestOutdoorWindow: string;
    peakPollutionWindow: string;
    recommendedActions: string[];
    indoorTip: string;
    environmentalInsight: string;
  };
}

export interface UserPreferences {
  sensitivity: 'none' | 'asthma_allergies' | 'children' | 'elderly' | 'athlete' | 'outdoor_worker';
  preferredExerciseTime: 'morning' | 'afternoon' | 'evening' | 'flexible';
  commuteMode: 'public_transit' | 'car' | 'two_wheeler' | 'cycling' | 'walking';
  householdProfile: {
    hasChildren: boolean;
    hasElderly: boolean;
    hasPets: boolean;
  };
  notificationSettings?: {
    highPollutionAlert: boolean;
    dailyMorningBrief: boolean;
    thresholdAqi: number;
  };
}

export interface AIRecommendationItem {
  title: string;
  reason: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  action: string;
  category: 'outdoor' | 'indoor' | 'commute' | 'lifestyle';
}

export interface AIStructuredResponse {
  summary: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'very_high' | 'severe';
  recommendations: AIRecommendationItem[];
  activitySafety: {
    outdoorExercise: { safe: boolean; advice: string };
    commute: { safe: boolean; advice: string };
    childOutdoorPlay: { safe: boolean; advice: string };
    indoorVentilation: { safe: boolean; advice: string };
  };
  dataSource: string;
  dataLimitations: string[];
  isDeterministicFallback?: boolean;
}

export interface ActivityLogInput {
  activityType: 'public_transit' | 'cycling' | 'walking' | 'carpooling' | 'remote_work' | 'tree_planted' | 'energy_conservation';
  quantity: number; // e.g., km or count
  date?: string;
  notes?: string;
}

export interface ActivityImpactResult {
  id: string;
  activityType: string;
  quantity: number;
  unit: string;
  co2SavedKg: number;
  equivalentTrees: number;
  calculationMethod: string;
  createdAt: string;
}

export interface CommunityReportInput {
  title: string;
  pollutionType: 'dust_construction' | 'garbage_burning' | 'crop_burning' | 'industrial_smoke' | 'vehicle_idling' | 'odor_chemical';
  description: string;
  locationName: string;
  latitude: number;
  longitude: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  reporterAlias?: string;
}
