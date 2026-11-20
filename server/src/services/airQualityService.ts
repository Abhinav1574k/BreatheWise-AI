import axios from 'axios';
import { AirQualityCache } from '../models/AirQualityCache.js';
import { isDbConnected } from '../db/index.js';
import { 
  AQICategory, 
  PollutantSubIndex, 
  AQIResult, 
  HourlyForecastPoint, 
  AirQualityPayload,
  PollutantValues
} from '../types/index.js';

// In-memory cache fallback for environments without active DB
const memoryCache = new Map<string, { timestamp: number; data: AirQualityPayload }>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface CpcbBreakpoint {
  bLo: number;
  bHi: number;
  iLo: number;
  iHi: number;
}

// Official CPCB 8-Pollutant Breakpoints
// Reference: Central Pollution Control Board (CPCB) NAQI Technical Report (October 2014)
export const CPCB_BREAKPOINTS: Record<string, CpcbBreakpoint[]> = {
  pm2_5: [
    { bLo: 0, bHi: 30, iLo: 0, iHi: 50 },
    { bLo: 31, bHi: 60, iLo: 51, iHi: 100 },
    { bLo: 61, bHi: 90, iLo: 101, iHi: 200 },
    { bLo: 91, bHi: 120, iLo: 201, iHi: 300 },
    { bLo: 121, bHi: 250, iLo: 301, iHi: 400 },
    { bLo: 251, bHi: 500, iLo: 401, iHi: 500 },
  ],
  pm10: [
    { bLo: 0, bHi: 50, iLo: 0, iHi: 50 },
    { bLo: 51, bHi: 100, iLo: 51, iHi: 100 },
    { bLo: 101, bHi: 250, iLo: 101, iHi: 200 },
    { bLo: 251, bHi: 350, iLo: 201, iHi: 300 },
    { bLo: 351, bHi: 430, iLo: 301, iHi: 400 },
    { bLo: 431, bHi: 600, iLo: 401, iHi: 500 },
  ],
  nitrogen_dioxide: [
    { bLo: 0, bHi: 40, iLo: 0, iHi: 50 },
    { bLo: 41, bHi: 80, iLo: 51, iHi: 100 },
    { bLo: 81, bHi: 180, iLo: 101, iHi: 200 },
    { bLo: 181, bHi: 280, iLo: 201, iHi: 300 },
    { bLo: 281, bHi: 400, iLo: 301, iHi: 400 },
    { bLo: 401, bHi: 800, iLo: 401, iHi: 500 },
  ],
  sulphur_dioxide: [
    { bLo: 0, bHi: 40, iLo: 0, iHi: 50 },
    { bLo: 41, bHi: 80, iLo: 51, iHi: 100 },
    { bLo: 81, bHi: 380, iLo: 101, iHi: 200 },
    { bLo: 381, bHi: 800, iLo: 201, iHi: 300 },
    { bLo: 801, bHi: 1600, iLo: 301, iHi: 400 },
    { bLo: 1601, bHi: 2500, iLo: 401, iHi: 500 },
  ],
  carbon_monoxide: [
    { bLo: 0, bHi: 1.0, iLo: 0, iHi: 50 },
    { bLo: 1.1, bHi: 2.0, iLo: 51, iHi: 100 },
    { bLo: 2.1, bHi: 10.0, iLo: 101, iHi: 200 },
    { bLo: 10.1, bHi: 17.0, iLo: 201, iHi: 300 },
    { bLo: 17.1, bHi: 34.0, iLo: 301, iHi: 400 },
    { bLo: 34.1, bHi: 60.0, iLo: 401, iHi: 500 },
  ],
  ozone: [
    { bLo: 0, bHi: 50, iLo: 0, iHi: 50 },
    { bLo: 51, bHi: 100, iLo: 51, iHi: 100 },
    { bLo: 101, bHi: 168, iLo: 101, iHi: 200 },
    { bLo: 169, bHi: 208, iLo: 201, iHi: 300 },
    { bLo: 209, bHi: 748, iLo: 301, iHi: 400 },
    { bLo: 749, bHi: 1000, iLo: 401, iHi: 500 },
  ],
  ammonia: [
    { bLo: 0, bHi: 200, iLo: 0, iHi: 50 },
    { bLo: 201, bHi: 400, iLo: 51, iHi: 100 },
    { bLo: 401, bHi: 800, iLo: 101, iHi: 200 },
    { bLo: 801, bHi: 1200, iLo: 201, iHi: 300 },
    { bLo: 1201, bHi: 1800, iLo: 301, iHi: 400 },
    { bLo: 1801, bHi: 2500, iLo: 401, iHi: 500 },
  ],
  lead: [
    { bLo: 0.0, bHi: 0.5, iLo: 0, iHi: 50 },
    { bLo: 0.5, bHi: 1.0, iLo: 51, iHi: 100 },
    { bLo: 1.1, bHi: 2.0, iLo: 101, iHi: 200 },
    { bLo: 2.1, bHi: 3.0, iLo: 201, iHi: 300 },
    { bLo: 3.1, bHi: 3.5, iLo: 301, iHi: 400 },
    { bLo: 3.6, bHi: 5.0, iLo: 401, iHi: 500 },
  ],
};

export function getAQICategory(aqi: number): { category: AQICategory; color: string } {
  if (aqi <= 50) return { category: 'Good', color: '#10B981' };
  if (aqi <= 100) return { category: 'Satisfactory', color: '#84CC16' };
  if (aqi <= 200) return { category: 'Moderate', color: '#EAB308' };
  if (aqi <= 300) return { category: 'Poor', color: '#F97316' };
  if (aqi <= 400) return { category: 'Very Poor', color: '#EF4444' };
  return { category: 'Severe', color: '#7F1D1D' };
}

export function calculateSubIndex(pollutant: string, concentration: number): number {
  const breakpoints = CPCB_BREAKPOINTS[pollutant];
  if (!breakpoints || concentration < 0 || isNaN(concentration)) return 0;

  for (const bp of breakpoints) {
    if (concentration >= bp.bLo && concentration <= bp.bHi) {
      const sub = ((bp.iHi - bp.iLo) / (bp.bHi - bp.bLo)) * (concentration - bp.bLo) + bp.iLo;
      return Math.round(sub);
    }
  }

  // Value exceeds highest breakpoint
  const last = breakpoints[breakpoints.length - 1];
  if (concentration > last.bHi) {
    return 500;
  }
  return 0;
}

export function calculateCpcbAQI(values: PollutantValues): {
  aqi: number;
  dominantPollutant: string;
  dominantPollutantName: string;
  breakdown: PollutantSubIndex[];
  cpcbQualified: boolean;
  qualificationNote?: string;
} {
  const pollutantDefs: Array<{
    key: string;
    name: string;
    val?: number | null;
    unit: string;
    period: '24-hour' | '8-hour';
  }> = [
    { key: 'pm2_5', name: 'PM2.5 (Fine Particles)', val: values.pm2_5, unit: 'µg/m³', period: '24-hour' },
    { key: 'pm10', name: 'PM10 (Coarse Particles)', val: values.pm10, unit: 'µg/m³', period: '24-hour' },
    { key: 'nitrogen_dioxide', name: 'Nitrogen Dioxide (NO₂)', val: values.nitrogen_dioxide, unit: 'µg/m³', period: '24-hour' },
    { key: 'sulphur_dioxide', name: 'Sulphur Dioxide (SO₂)', val: values.sulphur_dioxide, unit: 'µg/m³', period: '24-hour' },
    { key: 'carbon_monoxide', name: 'Carbon Monoxide (CO)', val: values.carbon_monoxide, unit: 'mg/m³', period: '8-hour' },
    { key: 'ozone', name: 'Ozone (O₃)', val: values.ozone, unit: 'µg/m³', period: '8-hour' },
  ];

  if (values.ammonia !== undefined && values.ammonia !== null) {
    pollutantDefs.push({ key: 'ammonia', name: 'Ammonia (NH₃)', val: values.ammonia, unit: 'µg/m³', period: '24-hour' });
  }
  if (values.lead !== undefined && values.lead !== null) {
    pollutantDefs.push({ key: 'lead', name: 'Lead (Pb)', val: values.lead, unit: 'µg/m³', period: '24-hour' });
  }

  // CPCB Qualification Rule:
  // Must have at least 3 pollutants monitored, AND at least one must be PM2.5 or PM10.
  const validPollutants = pollutantDefs.filter(
    (p) => p.val !== undefined && p.val !== null && !isNaN(p.val) && p.val >= 0
  );
  const hasParticulate = validPollutants.some((p) => p.key === 'pm2_5' || p.key === 'pm10');
  const cpcbQualified = validPollutants.length >= 3 && hasParticulate;

  let qualificationNote: string | undefined;
  if (!cpcbQualified) {
    if (validPollutants.length < 3) {
      qualificationNote = `Official CPCB standard requires at least 3 monitored pollutants (found ${validPollutants.length}). Sub-index estimates displayed for individual available parameters.`;
    } else if (!hasParticulate) {
      qualificationNote = 'Official CPCB standard requires at least one particulate parameter (PM2.5 or PM10) to determine overall National AQI.';
    }
  }

  let maxSub = 0;
  let dominant = pollutantDefs[0];

  const breakdown: PollutantSubIndex[] = pollutantDefs.map((item) => {
    const rawVal = item.val !== undefined && item.val !== null && !isNaN(item.val) ? item.val : 0;
    const sub = calculateSubIndex(item.key, rawVal);
    const { category, color } = getAQICategory(sub);

    if (sub > maxSub && item.val !== undefined && item.val !== null) {
      maxSub = sub;
      dominant = item;
    }

    return {
      pollutant: item.key,
      name: item.name,
      value: Math.round(rawVal * 10) / 10,
      unit: item.unit,
      subIndex: sub,
      category,
      color,
      averagingPeriod: item.period,
    };
  });

  return {
    aqi: maxSub,
    dominantPollutant: dominant.key,
    dominantPollutantName: dominant.name,
    breakdown,
    cpcbQualified,
    qualificationNote,
  };
}

export function getHealthAdvisory(category: AQICategory): string {
  switch (category) {
    case 'Good':
      return 'Air quality is considered satisfactory, and air pollution poses little or no risk.';
    case 'Satisfactory':
      return 'Minor breathing discomfort may occur to sensitive people with prolonged outdoor exposure.';
    case 'Moderate':
      return 'Breathing discomfort possible to people with lungs, asthma and heart diseases.';
    case 'Poor':
      return 'Breathing discomfort to most people on prolonged outdoor exposure. Limit heavy exertion outdoors.';
    case 'Very Poor':
      return 'Respiratory illness possible on prolonged exposure. Avoid strenuous outdoor activities; wear N95 when commuting.';
    case 'Severe':
      return 'Affects healthy people and seriously impacts those with existing diseases. Keep windows sealed, run purifiers, and remain indoors.';
  }
}

export async function fetchAirQualityData(
  latitude: number,
  longitude: number,
  locationName: string = 'Current Location',
  country: string = 'India',
  state?: string
): Promise<AirQualityPayload> {
  // Validate geographic bounds strictly
  if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new Error(`Invalid geographic coordinates [lat: ${latitude}, lon: ${longitude}]. Latitude must be between -90 and 90, longitude between -180 and 180.`);
  }

  const roundedLat = Math.round(latitude * 100) / 100;
  const roundedLon = Math.round(longitude * 100) / 100;
  const cacheKey = `aq_${roundedLat}_${roundedLon}`;

  // Check Memory Cache first
  const cachedMem = memoryCache.get(cacheKey);
  if (cachedMem && Date.now() - cachedMem.timestamp < CACHE_TTL_MS) {
    return cachedMem.data;
  }

  // Check MongoDB Cache if connected
  if (isDbConnected()) {
    try {
      const cachedDb = await AirQualityCache.findOne({ cacheKey });
      if (cachedDb && cachedDb.payload) {
        memoryCache.set(cacheKey, { timestamp: Date.now(), data: cachedDb.payload as AirQualityPayload });
        return cachedDb.payload as AirQualityPayload;
      }
    } catch (e) {
      console.warn('[Cache] Error reading from Mongo cache:', e);
    }
  }

  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi&forecast_days=2&timezone=auto`;

    const response = await axios.get(url, { timeout: 8000 });
    const data = response.data;

    const current = data.current || {};
    // Open-Meteo provides CO in µg/m³; CPCB standard uses mg/m³ (1 mg = 1000 µg)
    const coInMg = current.carbon_monoxide !== undefined ? current.carbon_monoxide / 1000 : null;

    const cpcb = calculateCpcbAQI({
      pm2_5: current.pm2_5,
      pm10: current.pm10,
      nitrogen_dioxide: current.nitrogen_dioxide,
      sulphur_dioxide: current.sulphur_dioxide,
      carbon_monoxide: coInMg,
      ozone: current.ozone,
    });

    const { category, color } = getAQICategory(cpcb.aqi);

    // Parse Hourly Forecast (next 24 hours)
    const hourlyTimes: string[] = data.hourly?.time || [];
    const hourlyPm25: number[] = data.hourly?.pm2_5 || [];
    const hourlyPm10: number[] = data.hourly?.pm10 || [];
    const hourlyNo2: number[] = data.hourly?.nitrogen_dioxide || [];
    const hourlyOzone: number[] = data.hourly?.ozone || [];

    const nowIso = new Date().toISOString();
    const currentIndex = hourlyTimes.findIndex((t) => new Date(t).getTime() >= new Date().getTime() - 3600000);
    const startIndex = currentIndex >= 0 ? currentIndex : 0;
    const next24Times = hourlyTimes.slice(startIndex, startIndex + 24);

    let lowestAqi = 999;
    let lowestAqiTime = '';
    let highestAqi = 0;
    let highestAqiTime = '';

    const hourlyPoints: HourlyForecastPoint[] = next24Times.map((timeStr, idx) => {
      const realIdx = startIndex + idx;
      const pm25Val = hourlyPm25[realIdx] || 0;
      const pm10Val = hourlyPm10[realIdx] || 0;
      const subPm25 = calculateSubIndex('pm2_5', pm25Val);
      const subPm10 = calculateSubIndex('pm10', pm10Val);
      const computedAqi = Math.max(subPm25, subPm10);
      const ptCat = getAQICategory(computedAqi);

      // Check outdoor window optimality
      const hourDate = new Date(timeStr);
      const hour = hourDate.getHours();
      const isDaytime = hour >= 6 && hour <= 20;

      if (computedAqi < lowestAqi && isDaytime) {
        lowestAqi = computedAqi;
        lowestAqiTime = `${hour}:00 - ${hour + 1}:00`;
      }
      if (computedAqi > highestAqi) {
        highestAqi = computedAqi;
        highestAqiTime = `${hour}:00 - ${hour + 1}:00`;
      }

      let activityRating: 'Excellent' | 'Good' | 'Moderate' | 'Avoid' = 'Good';
      if (computedAqi <= 50) activityRating = 'Excellent';
      else if (computedAqi <= 100) activityRating = 'Good';
      else if (computedAqi <= 200) activityRating = 'Moderate';
      else activityRating = 'Avoid';

      return {
        time: timeStr,
        aqi: computedAqi,
        category: ptCat.category,
        pm2_5: Math.round(pm25Val * 10) / 10,
        pm10: Math.round(pm10Val * 10) / 10,
        ozone: Math.round((hourlyOzone[realIdx] || 0) * 10) / 10,
        nitrogen_dioxide: Math.round((hourlyNo2[realIdx] || 0) * 10) / 10,
        optimalActivity: isDaytime && computedAqi <= 120,
        activityRating,
      };
    });

    const bestWindow = lowestAqiTime || 'Mid-day solar dispersion window (12:00 - 14:00)';
    const peakWindow = highestAqiTime || 'Evening temperature inversion & traffic peak (18:00 - 21:00)';

    const payload: AirQualityPayload = {
      location: {
        name: locationName,
        latitude,
        longitude,
        country,
        state,
      },
      current: {
        aqi: cpcb.aqi,
        category,
        color,
        dominantPollutant: cpcb.dominantPollutant,
        dominantPollutantName: cpcb.dominantPollutantName,
        standard: 'MODELLED_CPCB_NAQI',
        breakdown: cpcb.breakdown,
        cpcbQualified: cpcb.cpcbQualified,
        qualificationNote: cpcb.qualificationNote,
        averagingBasis: 'Modelled hourly estimates evaluated against CPCB 24-hr (particulates/gases) & 8-hr (CO/O₃) breakpoints',
        dataFreshness: 'Updated just now (Model Forecast)',
        observedAt: current.time || nowIso,
        dataSource: 'Open-Meteo European CAMS & ECMWF Boundary Layer Models',
        dataType: 'Model-Based Atmospheric Estimation',
        summary: `Modelled CPCB-Equivalent Index for ${locationName} is ${cpcb.aqi} (${category}), driven primarily by ${cpcb.dominantPollutantName}. (Atmospheric model estimate, not official ground station measurement).`,
        healthAdvisory: getHealthAdvisory(category),
      },
      usAqi: current.us_aqi,
      europeanAqi: current.european_aqi,
      hourly: hourlyPoints,
      dailyInsight: {
        summary: `Modelled atmospheric estimate for ${locationName} indicates an equivalent CPCB category of ${category} (${cpcb.aqi}). Atmospheric dispersion peaks during mid-day sunlight, while surface inversions trap particulate matter during dawn and late evening.`,
        bestOutdoorWindow: bestWindow,
        peakPollutionWindow: peakWindow,
        recommendedActions: [
          cpcb.aqi > 150 ? 'Wear an N95 certified mask during road commutes.' : 'Comfortable conditions for standard commutes.',
          cpcb.aqi > 200 ? 'Shift intense endurance training indoors.' : 'Outdoor physical activities are acceptable within recommended hours.',
          'Keep vehicle air conditioning on internal recirculation in heavy traffic corridors.',
        ],
        indoorTip: cpcb.aqi > 150 
          ? 'Seal drafty balconies and ventilate only during the cleanest forecast window.' 
          : 'Natural ventilation is safe. Open cross-breeze windows for 30 minutes.',
        environmentalInsight: `Choosing active transit or shared mobility today prevents ~1.4kg CO₂ emissions per 10km avoided in personal car usage.`,
      },
    };

    // Store in memory cache
    memoryCache.set(cacheKey, { timestamp: Date.now(), data: payload });

    // Store in DB if available
    if (isDbConnected()) {
      AirQualityCache.findOneAndUpdate(
        { cacheKey },
        {
          cacheKey,
          latitude,
          longitude,
          locationName,
          provider: 'open-meteo',
          dataType: 'Model-Based Atmospheric Estimation',
          payload,
          createdAt: new Date(),
        },
        { upsert: true }
      ).catch((err) => console.warn('[Cache] Could not persist to Mongo:', err.message));
    }

    return payload;
  } catch (error: any) {
    console.error(`[AirQualityService] Error fetching live data for [${latitude}, ${longitude}]:`, error.message);
    // If cache has any data for this location, return it
    if (cachedMem) return cachedMem.data;

    // Graceful scientific estimation fallback
    return getFallbackPayload(latitude, longitude, locationName, country, state);
  }
}

function getFallbackPayload(
  latitude: number,
  longitude: number,
  locationName: string,
  country: string,
  state?: string
): AirQualityPayload {
  const fallbackValues = {
    pm2_5: 58.4,
    pm10: 112.0,
    nitrogen_dioxide: 42.1,
    sulphur_dioxide: 18.5,
    carbon_monoxide: 1.2,
    ozone: 34.0,
  };
  const cpcb = calculateCpcbAQI(fallbackValues);
  const { category, color } = getAQICategory(cpcb.aqi);

  const hourly: HourlyForecastPoint[] = Array.from({ length: 24 }).map((_, i) => {
    const d = new Date();
    d.setHours(d.getHours() + i);
    const variance = Math.sin((i / 24) * Math.PI * 2) * 20;
    const pointAqi = Math.max(30, Math.round(cpcb.aqi + variance));
    const ptCat = getAQICategory(pointAqi);
    return {
      time: d.toISOString(),
      aqi: pointAqi,
      category: ptCat.category,
      pm2_5: Math.round(fallbackValues.pm2_5 + variance * 0.4),
      pm10: Math.round(fallbackValues.pm10 + variance * 0.8),
      ozone: 32,
      nitrogen_dioxide: 38,
      optimalActivity: pointAqi <= 100,
      activityRating: pointAqi <= 100 ? 'Good' : 'Moderate',
    };
  });

  return {
    location: { name: locationName, latitude, longitude, country, state },
    current: {
      aqi: cpcb.aqi,
      category,
      color,
      dominantPollutant: cpcb.dominantPollutant,
      dominantPollutantName: cpcb.dominantPollutantName,
      standard: 'MODELLED_CPCB_NAQI',
      breakdown: cpcb.breakdown,
      cpcbQualified: true,
      averagingBasis: 'Simulated Model Approximation',
      dataFreshness: 'Simulated Model Estimate (Network Offline Mode)',
      observedAt: new Date().toISOString(),
      dataSource: 'BreatheWise Offline Model Engine',
      dataType: 'Simulated',
      summary: `Simulated atmospheric model indicates moderate conditions for ${locationName}. (Not official station data).`,
      healthAdvisory: getHealthAdvisory(category),
    },
    usAqi: 115,
    europeanAqi: 48,
    hourly,
    dailyInsight: {
      summary: `Offline atmospheric simulation: Particulate concentrations fluctuate with diurnal thermal boundaries.`,
      bestOutdoorWindow: '11:00 AM - 1:00 PM',
      peakPollutionWindow: '7:00 PM - 10:00 PM',
      recommendedActions: [
        'Prefer indoor gym training if local smog haze is visibly observed.',
        'Ensure home ventilation filters are free of coarse dust.',
      ],
      indoorTip: 'Run air purifiers on auto mode during nighttime sleeping hours.',
      environmentalInsight: 'Car-free commuting reduces local urban particulate hotspots by up to 28%.',
    },
  };
}
