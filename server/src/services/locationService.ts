import axios from 'axios';

export interface LocationSearchResult {
  id: string;
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  city: string;
  state?: string;
  country: string;
}

const POPULAR_PRESETS: LocationSearchResult[] = [
  { id: 'delhi', name: 'New Delhi', displayName: 'New Delhi, Delhi, India', latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India' },
  { id: 'mumbai', name: 'Mumbai', displayName: 'Mumbai, Maharashtra, India', latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { id: 'bengaluru', name: 'Bengaluru', displayName: 'Bengaluru, Karnataka, India', latitude: 12.9716, longitude: 77.5946, city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  { id: 'kolkata', name: 'Kolkata', displayName: 'Kolkata, West Bengal, India', latitude: 22.5726, longitude: 88.3639, city: 'Kolkata', state: 'West Bengal', country: 'India' },
  { id: 'chennai', name: 'Chennai', displayName: 'Chennai, Tamil Nadu, India', latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
  { id: 'hyderabad', name: 'Hyderabad', displayName: 'Hyderabad, Telangana, India', latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India' },
  { id: 'pune', name: 'Pune', displayName: 'Pune, Maharashtra, India', latitude: 18.5204, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India' },
  { id: 'ahmedabad', name: 'Ahmedabad', displayName: 'Ahmedabad, Gujarat, India', latitude: 23.0225, longitude: 72.5714, city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
  { id: 'london', name: 'London', displayName: 'London, Greater London, United Kingdom', latitude: 51.5074, longitude: -0.1278, city: 'London', country: 'United Kingdom' },
  { id: 'newyork', name: 'New York', displayName: 'New York, United States', latitude: 40.7128, longitude: -74.0060, city: 'New York', country: 'United States' },
  { id: 'tokyo', name: 'Tokyo', displayName: 'Tokyo, Japan', latitude: 35.6762, longitude: 139.6503, city: 'Tokyo', country: 'Japan' },
  { id: 'singapore', name: 'Singapore', displayName: 'Singapore, Singapore', latitude: 1.3521, longitude: 103.8198, city: 'Singapore', country: 'Singapore' },
];

export async function searchLocations(query: string): Promise<LocationSearchResult[]> {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return POPULAR_PRESETS.slice(0, 8);

  // Check matching presets first
  const matchedPresets = POPULAR_PRESETS.filter(
    (p) => p.name.toLowerCase().includes(trimmed) || p.displayName.toLowerCase().includes(trimmed)
  );

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'BreatheWiseAI-Platform/1.0 (contact@breathewise.ai)',
        'Accept-Language': 'en',
      },
      timeout: 5000,
    });

    const nominatimResults: LocationSearchResult[] = (response.data || []).map((item: any) => {
      const addr = item.address || {};
      const cityName = addr.city || addr.town || addr.village || addr.county || item.name || query;
      return {
        id: `nom_${item.place_id}`,
        name: cityName,
        displayName: item.display_name,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        city: cityName,
        state: addr.state,
        country: addr.country || 'Unknown',
      };
    });

    // Merge without duplicates
    const combined = [...matchedPresets];
    for (const item of nominatimResults) {
      if (!combined.some((c) => Math.abs(c.latitude - item.latitude) < 0.05 && Math.abs(c.longitude - item.longitude) < 0.05)) {
        combined.push(item);
      }
    }
    return combined.slice(0, 8);
  } catch (error) {
    console.warn('[LocationService] Nominatim search failed or rate-limited; returning matched presets:', error);
    return matchedPresets.length > 0 ? matchedPresets : POPULAR_PRESETS.slice(0, 5);
  }
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<LocationSearchResult> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'BreatheWiseAI-Platform/1.0 (contact@breathewise.ai)',
      },
      timeout: 4000,
    });
    const addr = response.data?.address || {};
    const cityName = addr.city || addr.town || addr.village || addr.suburb || addr.county || 'Detected Area';
    return {
      id: `geo_${latitude.toFixed(3)}_${longitude.toFixed(3)}`,
      name: cityName,
      displayName: response.data?.display_name || `${cityName}, ${addr.country || ''}`,
      latitude,
      longitude,
      city: cityName,
      state: addr.state,
      country: addr.country || 'Local Region',
    };
  } catch (error) {
    return {
      id: `coord_${latitude.toFixed(3)}_${longitude.toFixed(3)}`,
      name: 'Custom Location',
      displayName: `Coordinates [${latitude.toFixed(2)}, ${longitude.toFixed(2)}]`,
      latitude,
      longitude,
      city: 'Local Area',
      country: 'India',
    };
  }
}

export function getDefaultPresets(): LocationSearchResult[] {
  return POPULAR_PRESETS;
}
