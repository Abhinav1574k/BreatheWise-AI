import { 
  AirQualityPayload, 
  LocationItem, 
  AIStructuredResponse, 
  PlannerResult, 
  ImpactSummary, 
  ActivityImpactResult, 
  CommunityReport, 
  UserPreferences 
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

export async function fetchAirQuality(
  lat: number,
  lon: number,
  name: string,
  country?: string,
  state?: string
): Promise<AirQualityPayload> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString(),
    name,
    country: country || 'India',
  });
  if (state) params.append('state', state);

  const res = await fetch(`${API_BASE}/air-quality/current?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch air quality data');
  const json = await res.json();
  return json.data;
}

export async function searchLocations(query: string): Promise<LocationItem[]> {
  const res = await fetch(`${API_BASE}/locations/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Location search failed');
  const json = await res.json();
  return json.data;
}

export async function reverseGeocode(lat: number, lon: number): Promise<LocationItem> {
  const res = await fetch(`${API_BASE}/locations/reverse?lat=${lat}&lon=${lon}`);
  if (!res.ok) throw new Error('Reverse geocoding failed');
  const json = await res.json();
  return json.data;
}

export async function getPresetLocations(): Promise<LocationItem[]> {
  const res = await fetch(`${API_BASE}/locations/presets`);
  if (!res.ok) throw new Error('Failed to fetch presets');
  const json = await res.json();
  return json.data;
}

export async function getAIRecommendations(
  locationName: string,
  aqiData: any,
  userPreferences?: Partial<UserPreferences>
): Promise<AIStructuredResponse> {
  const res = await fetch(`${API_BASE}/ai/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locationName, aqiData, userPreferences }),
  });
  if (!res.ok) throw new Error('Failed to generate AI recommendations');
  const json = await res.json();
  return json.data;
}

export async function chatWithAI(
  message: string,
  locationName: string,
  aqiData?: any,
  userPreferences?: Partial<UserPreferences>,
  chatHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  sessionId?: string
): Promise<{ reply: string; isFallback: boolean; source?: 'Gemini AI' | 'Deterministic Rule Engine'; model?: string; citations: string[]; timestamp: string }> {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      locationName,
      aqiData,
      userPreferences,
      chatHistory,
      sessionId,
    }),
  });
  if (!res.ok) throw new Error('AI chat failed');
  const json = await res.json();
  return json.data;
}

export async function generateDailyPlan(input: {
  latitude: number;
  longitude: number;
  locationName: string;
  wakeTime?: string;
  commuteStartTime?: string;
  returnCommuteTime?: string;
  exercisePreference?: string;
  activityType?: string;
  sensitivity?: string;
}): Promise<PlannerResult> {
  const res = await fetch(`${API_BASE}/planner/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to generate plan');
  const json = await res.json();
  return json.data;
}

export async function getImpactSummary(): Promise<ImpactSummary> {
  const res = await fetch(`${API_BASE}/impact/summary`);
  if (!res.ok) throw new Error('Failed to fetch impact summary');
  const json = await res.json();
  return json.data;
}

export async function logActivity(
  activityType: string,
  quantity: number,
  notes?: string
): Promise<ActivityImpactResult> {
  const res = await fetch(`${API_BASE}/impact/activity`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activityType, quantity, notes }),
  });
  if (!res.ok) throw new Error('Failed to log activity');
  const json = await res.json();
  return json.data;
}

export async function getCommunityInsights(): Promise<any> {
  const res = await fetch(`${API_BASE}/community/insights`);
  if (!res.ok) throw new Error('Failed to fetch community insights');
  const json = await res.json();
  return json.data;
}

export async function getCommunityReports(): Promise<CommunityReport[]> {
  const res = await fetch(`${API_BASE}/community/reports`);
  if (!res.ok) throw new Error('Failed to fetch community reports');
  const json = await res.json();
  return json.data;
}

export async function createCommunityReport(report: {
  title: string;
  pollutionType: string;
  description: string;
  locationName: string;
  latitude: number;
  longitude: number;
  severity: string;
  reporterAlias?: string;
}): Promise<CommunityReport> {
  const res = await fetch(`${API_BASE}/community/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(report),
  });
  if (!res.ok) throw new Error('Failed to submit report');
  const json = await res.json();
  return json.data;
}

export async function upvoteCommunityReport(id: string): Promise<CommunityReport> {
  const res = await fetch(`${API_BASE}/community/reports/${id}/upvote`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to upvote report');
  const json = await res.json();
  return json.data;
}

export async function getUserPreferences(): Promise<UserPreferences> {
  const res = await fetch(`${API_BASE}/user/preferences`);
  if (!res.ok) throw new Error('Failed to fetch user preferences');
  const json = await res.json();
  return json.data;
}

export async function updateUserPreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
  const res = await fetch(`${API_BASE}/user/preferences`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prefs),
  });
  if (!res.ok) throw new Error('Failed to update preferences');
  const json = await res.json();
  return json.data;
}
