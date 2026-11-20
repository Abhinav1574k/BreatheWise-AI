import { fetchAirQualityData } from './airQualityService.js';
import { HourlyForecastPoint, AQICategory } from '../types/index.js';

export interface PlannerInput {
  latitude: number;
  longitude: number;
  locationName: string;
  wakeTime?: string; // e.g. "06:30"
  commuteStartTime?: string; // e.g. "08:30"
  returnCommuteTime?: string; // e.g. "18:00"
  exercisePreference?: 'morning' | 'afternoon' | 'evening' | 'none';
  activityType?: 'running' | 'cycling' | 'walking' | 'gym' | 'rest';
  sensitivity?: string;
}

export interface ScheduleItem {
  id: string;
  timeSlot: string;
  title: string;
  activityType: string;
  status: 'safe' | 'caution' | 'hazardous';
  predictedAqi: number;
  category: AQICategory;
  pm2_5: number;
  recommendation: string;
  rationale: string;
  actionableChecklist: string[];
}

export interface PlannerResult {
  locationName: string;
  generatedDate: string;
  summary: string;
  overallRating: 'Favorable' | 'Challenging' | 'Hazardous';
  bestExerciseWindow: string;
  safestCommuteWindow: string;
  schedule: ScheduleItem[];
  dataFreshness: string;
}

export async function generateDailyPlan(input: PlannerInput): Promise<PlannerResult> {
  const aqData = await fetchAirQualityData(input.latitude, input.longitude, input.locationName);
  const hourly = aqData.hourly || [];

  // Helper to find forecast point for a given hour
  const getPointForHour = (hour: number): HourlyForecastPoint => {
    const found = hourly.find((pt) => {
      const d = new Date(pt.time);
      return d.getHours() === hour;
    });
    return (
      found || {
        time: new Date().toISOString(),
        aqi: aqData.current.aqi,
        category: aqData.current.category,
        pm2_5: aqData.current.breakdown.find((b) => b.pollutant === 'pm2_5')?.value || 50,
        pm10: 100,
        ozone: 30,
        nitrogen_dioxide: 40,
        optimalActivity: false,
        activityRating: 'Moderate',
      }
    );
  };

  const schedule: ScheduleItem[] = [];

  // 1. Morning Routine / Air Check (around 07:00)
  const morningPoint = getPointForHour(7);
  schedule.push({
    id: 'plan_morning_check',
    timeSlot: '07:00 AM – 07:30 AM',
    title: 'Morning Air Condition Check & Natural Light Exposure',
    activityType: 'routine',
    status: morningPoint.aqi <= 100 ? 'safe' : morningPoint.aqi <= 200 ? 'caution' : 'hazardous',
    predictedAqi: morningPoint.aqi,
    category: morningPoint.category,
    pm2_5: morningPoint.pm2_5,
    recommendation: morningPoint.aqi <= 100 
      ? 'Safe to open balcony doors and hydrate.' 
      : 'Keep windows closed until morning temperature inversion lifts.',
    rationale: `Early morning ground inversion traps particulate matter (predicted PM2.5: ${morningPoint.pm2_5} µg/m³). Wait for solar warming to initiate vertical mixing.`,
    actionableChecklist: [
      morningPoint.aqi > 150 ? 'Keep bedroom windows sealed' : 'Air out sleeping quarters for 15 mins',
      'Drink a glass of warm water with antioxidants (citrus or green tea)',
      'Check local micro-climate forecast',
    ],
  });

  // 2. Exercise Slot: Morning
  const chosenActivity = input.activityType || 'running';
  if (input.exercisePreference === 'morning') {
    const workoutPoint = getPointForHour(6);
    const isOutdoorOk = workoutPoint.aqi <= 150 && chosenActivity !== 'gym';
    schedule.push({
      id: 'plan_morning_workout',
      timeSlot: '06:00 AM – 07:00 AM',
      title: chosenActivity === 'gym' 
        ? 'Indoor Gym Workout' 
        : isOutdoorOk 
        ? `Outdoor Morning ${chosenActivity.charAt(0).toUpperCase() + chosenActivity.slice(1)}` 
        : 'Indoor Mobility & Strength Alternative',
      activityType: isOutdoorOk ? 'outdoor_fitness' : 'indoor_fitness',
      status: workoutPoint.aqi <= 100 ? 'safe' : workoutPoint.aqi <= 200 ? 'caution' : 'hazardous',
      predictedAqi: workoutPoint.aqi,
      category: workoutPoint.category,
      pm2_5: workoutPoint.pm2_5,
      recommendation: isOutdoorOk 
        ? `Safe for outdoor ${chosenActivity}. Focus on shaded park loops.` 
        : `Shift ${chosenActivity} indoors. High minute ventilation outside risks deep lung particle deposition.`,
      rationale: `Predicted AQI is ${workoutPoint.aqi} (${workoutPoint.category}). ${isOutdoorOk ? 'Particulate concentrations are within tolerable aerobic thresholds.' : 'Exercise ventilation exceeds 50 L/min, dramatically accelerating particle inhalation.'}`,
      actionableChecklist: isOutdoorOk
        ? ['Route away from high-density bus/truck corridors', 'Wear breathable sunglasses', 'Stay hydrated']
        : ['Perform indoor treadmill, yoga, or calisthenics', 'Ensure indoor air purifier is running'],
    });
  }

  // 3. Morning Commute (around 08:30)
  const commutePoint = getPointForHour(9);
  schedule.push({
    id: 'plan_morning_commute',
    timeSlot: '08:30 AM – 09:30 AM',
    title: 'Morning Urban Commute Precautions',
    activityType: 'commute',
    status: commutePoint.aqi <= 100 ? 'safe' : commutePoint.aqi <= 200 ? 'caution' : 'hazardous',
    predictedAqi: commutePoint.aqi,
    category: commutePoint.category,
    pm2_5: commutePoint.pm2_5,
    recommendation: commutePoint.aqi > 150 
      ? 'Equip N95 respirator mask and switch vehicle climate control to internal recirculation.' 
      : 'Standard commute conditions. Walk or cycle if distance is under 3km.',
    rationale: `Morning rush hour intensifies vehicle exhaust (NO₂ and ultra-fine carbon). Predicted AQI is ${commutePoint.aqi}.`,
    actionableChecklist: [
      commutePoint.aqi > 150 ? 'Wear certified N95 mask during walking or bike transit' : 'Enjoy active walking/cycling',
      'Set vehicle ventilation to internal recirculation mode',
      'Keep car windows completely rolled up near traffic bottlenecks',
    ],
  });

  // 4. Mid-Day Workplace Air & Freshness (around 13:00)
  const midDayPoint = getPointForHour(13);
  schedule.push({
    id: 'plan_midday_air',
    timeSlot: '01:00 PM – 02:00 PM',
    title: 'Mid-Day Lunch Walk & Solar Dispersion Window',
    activityType: 'workplace',
    status: midDayPoint.aqi <= 100 ? 'safe' : 'caution',
    predictedAqi: midDayPoint.aqi,
    category: midDayPoint.category,
    pm2_5: midDayPoint.pm2_5,
    recommendation: 'Solar boundary layer expansion reaches daily peak; outdoor air quality typically improves.',
    rationale: `Thermal solar radiation induces convective mixing, diffusing surface particulates (AQI projected at ${midDayPoint.aqi}).`,
    actionableChecklist: [
      'Take a brisk 15-minute post-lunch outdoor stroll if AQI < 150',
      'Perform 5 minutes of mindful box breathing in a clean environment',
      'Hydrate to support mucosal clearing',
    ],
  });

  // 5. Afternoon Exercise Alternative (if preferred)
  if (input.exercisePreference === 'afternoon') {
    const afternoonPoint = getPointForHour(15);
    const isOutdoorOk = afternoonPoint.aqi <= 150 && chosenActivity !== 'gym';
    schedule.push({
      id: 'plan_afternoon_workout',
      timeSlot: '03:00 PM – 04:00 PM',
      title: chosenActivity === 'gym'
        ? 'Afternoon Gym Training'
        : isOutdoorOk
        ? `Afternoon ${chosenActivity.charAt(0).toUpperCase() + chosenActivity.slice(1)} Session`
        : 'Indoor Cardio & Conditioning',
      activityType: isOutdoorOk ? 'outdoor_fitness' : 'indoor_fitness',
      status: afternoonPoint.aqi <= 100 ? 'safe' : 'caution',
      predictedAqi: afternoonPoint.aqi,
      category: afternoonPoint.category,
      pm2_5: afternoonPoint.pm2_5,
      recommendation: isOutdoorOk
        ? `Afternoon solar mixing offers clean exposure window for ${chosenActivity}.`
        : 'Moderate particulates; indoor workout recommended.',
      rationale: `Convective boundary mixing is strongest during mid-afternoon (Predicted AQI: ${afternoonPoint.aqi}).`,
      actionableChecklist: [
        'Hydrate with electrolytes',
        'Avoid high-sun direct exposure during peak UV index',
        'Finish workout before evening traffic inversion starts',
      ],
    });
  }

  // 6. Evening Commute (around 18:00)
  const eveningCommutePoint = getPointForHour(18);
  schedule.push({
    id: 'plan_evening_commute',
    timeSlot: '06:00 PM – 07:30 PM',
    title: 'Evening Rush Hour Exposure Management',
    activityType: 'commute',
    status: eveningCommutePoint.aqi <= 100 ? 'safe' : eveningCommutePoint.aqi <= 200 ? 'caution' : 'hazardous',
    predictedAqi: eveningCommutePoint.aqi,
    category: eveningCommutePoint.category,
    pm2_5: eveningCommutePoint.pm2_5,
    recommendation: eveningCommutePoint.aqi > 180 
      ? 'Avoid open two-wheeler commutes on clogged ring roads without an N95 mask.' 
      : 'Normal commute guidelines. Opt for metro or mass rapid transit.',
    rationale: `Evening traffic convergence coincides with cooling surface air, trapping vehicle tailpipe emissions near street level (AQI: ${eveningCommutePoint.aqi}).`,
    actionableChecklist: [
      'Avoid standing near diesel generator exhaust or open garbage burning',
      eveningCommutePoint.aqi > 150 ? 'Wear N95 respirator' : 'Standard commute',
      'Choose metro/rail transit over surface road congestion when possible',
    ],
  });

  // 7. Evening Exercise (if preferred)
  if (input.exercisePreference === 'evening') {
    const eveningWorkoutPoint = getPointForHour(19);
    const isOutdoorOk = eveningWorkoutPoint.aqi <= 120 && chosenActivity !== 'gym';
    schedule.push({
      id: 'plan_evening_workout',
      timeSlot: '07:30 PM – 08:30 PM',
      title: chosenActivity === 'gym'
        ? 'Evening Indoor Gym Workout'
        : isOutdoorOk
        ? `Evening Outdoor ${chosenActivity.charAt(0).toUpperCase() + chosenActivity.slice(1)}`
        : `Indoor ${chosenActivity.charAt(0).toUpperCase() + chosenActivity.slice(1)} Alternative (Gym / Indoor Training)`,
      activityType: isOutdoorOk ? 'outdoor_fitness' : 'indoor_fitness',
      status: eveningWorkoutPoint.aqi <= 100 ? 'safe' : eveningWorkoutPoint.aqi <= 200 ? 'caution' : 'hazardous',
      predictedAqi: eveningWorkoutPoint.aqi,
      category: eveningWorkoutPoint.category,
      pm2_5: eveningWorkoutPoint.pm2_5,
      recommendation: isOutdoorOk
        ? 'Cooler evening conditions are acceptable for moderate exertion.'
        : 'Nocturnal boundary layer inversion is setting in; train indoors to avoid smog inhalation.',
      rationale: `Evening air often traps particulate emissions (projected AQI: ${eveningWorkoutPoint.aqi}). Indoor air with active HEPA filtration is safer.`,
      actionableChecklist: isOutdoorOk
        ? ['Wear reflective gear for visibility', 'Keep cardio duration under 45 mins']
        : ['Exercise in room with closed windows', 'Ensure air purifier is running on medium fan speed'],
    });
  }

  // 8. Night Recovery / Sleeping Environment Setup
  const nightPoint = getPointForHour(21);
  schedule.push({
    id: 'plan_night_recovery',
    timeSlot: '09:00 PM – 10:30 PM',
    title: 'Home Air Sanctuary & Sleep Environment Setup',
    activityType: 'recovery',
    status: nightPoint.aqi <= 100 ? 'safe' : 'caution',
    predictedAqi: nightPoint.aqi,
    category: nightPoint.category,
    pm2_5: nightPoint.pm2_5,
    recommendation: 'Ensure bedroom air purifier is active on sleep mode to maintain indoor PM2.5 below 15 µg/m³.',
    rationale: `Ambient air quality often deteriorates overnight due to nocturnal surface temperature inversions.`,
    actionableChecklist: [
      'Seal bedroom windows 1 hour before sleeping',
      'Run HEPA air purifier on quiet or medium fan mode',
      'Avoid burning aromatic candles, mosquito coils, or incense sticks indoors',
    ],
  });

  // Calculate overall rating
  const avgAqi = schedule.reduce((sum, s) => sum + s.predictedAqi, 0) / schedule.length;
  let overallRating: 'Favorable' | 'Challenging' | 'Hazardous' = 'Favorable';
  if (avgAqi > 250) overallRating = 'Hazardous';
  else if (avgAqi > 120) overallRating = 'Challenging';

  return {
    locationName: input.locationName,
    generatedDate: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }),
    summary: `Daily plan tailored for ${input.locationName} based on 24-hour Open-Meteo atmospheric forecast curves. Expected average daytime AQI is ${Math.round(avgAqi)}.`,
    overallRating,
    bestExerciseWindow: aqData.dailyInsight.bestOutdoorWindow,
    safestCommuteWindow: '10:30 AM – 12:00 PM or Early Afternoon',
    schedule,
    dataFreshness: aqData.current.dataFreshness,
  };
}
