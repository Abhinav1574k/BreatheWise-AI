import { calculateSubIndex, calculateCpcbAQI, getAQICategory, fetchAirQualityData } from './services/airQualityService.js';
import { searchLocations, reverseGeocode, getDefaultPresets } from './services/locationService.js';
import { generateAIRecommendations, chatWithAICompanion, getDeterministicRecommendations } from './services/geminiService.js';
import { generateDailyPlan } from './services/plannerService.js';
import { logUserActivity, getUserImpactSummary, EMISSION_FACTORS } from './services/impactService.js';
import { connectDB } from './db/index.js';

async function runTestSuite() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║             BREATHEWISE AI COMPREHENSIVE TEST SUITE            ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, desc: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${desc}`);
      failed++;
    }
  }

  // 1. CPCB Breakpoints and NAQI Formula
  console.log('\n[TEST GROUP 1] CPCB NAQI Breakpoint Calculation Verification');
  const pm25SubGood = calculateSubIndex('pm2_5', 15); // should be in 0-30 -> 0-50
  assert(pm25SubGood >= 0 && pm25SubGood <= 50, `PM2.5 = 15 µg/m³ produces Good sub-index (${pm25SubGood})`);

  const pm25SubPoor = calculateSubIndex('pm2_5', 105); // should be in 91-120 -> 201-300
  assert(pm25SubPoor >= 201 && pm25SubPoor <= 300, `PM2.5 = 105 µg/m³ produces Poor sub-index (${pm25SubPoor})`);

  const pm25SubSevere = calculateSubIndex('pm2_5', 280); // > 250 -> 401-500
  assert(pm25SubSevere >= 401, `PM2.5 = 280 µg/m³ produces Severe sub-index (${pm25SubSevere})`);

  const pm10Sub = calculateSubIndex('pm10', 175); // 101-250 -> 101-200
  assert(pm10Sub >= 101 && pm10Sub <= 200, `PM10 = 175 µg/m³ produces Moderate sub-index (${pm10Sub})`);

  const composite = calculateCpcbAQI({
    pm2_5: 85,
    pm10: 120,
    nitrogen_dioxide: 35,
    sulphur_dioxide: 15,
    carbon_monoxide: 1.2,
    ozone: 40,
  });
  assert(composite.aqi > 0, `Composite NAQI correctly computes maximum sub-index (${composite.aqi})`);
  assert(composite.dominantPollutant.length > 0, `Identified dominant pollutant: ${composite.dominantPollutantName}`);
  assert(composite.breakdown.length === 6, 'All 6 critical pollutants included in breakdown');

  // 2. Location Engine & Geocoding
  console.log('\n[TEST GROUP 2] Location Engine & Search');
  const presets = getDefaultPresets();
  assert(presets.length >= 8, `Default presets available (${presets.length} presets)`);
  assert(presets.some((p) => p.name === 'New Delhi'), 'New Delhi preset present');
  assert(presets.some((p) => p.name === 'Mumbai'), 'Mumbai preset present');
  assert(presets.some((p) => p.name === 'Bengaluru'), 'Bengaluru preset present');

  const searchResults = await searchLocations('Bengaluru');
  assert(searchResults.length > 0, `Search for 'Bengaluru' returns ${searchResults.length} candidates`);

  const revGeo = await reverseGeocode(28.6139, 77.2090);
  assert(revGeo.latitude === 28.6139 && revGeo.longitude === 77.2090, 'Reverse geocode returns valid coordinate entity');

  // 3. Live Atmospheric Integration (Open-Meteo)
  console.log('\n[TEST GROUP 3] Atmospheric Telemetry & 24h Hourly Forecast');
  const aqData = await fetchAirQualityData(28.6139, 77.2090, 'New Delhi');
  assert(aqData.current.aqi > 0, `Live CPCB AQI fetched and calculated (${aqData.current.aqi} - ${aqData.current.category})`);
  assert(aqData.hourly.length === 24, `24-hour diurnal forecast points generated (${aqData.hourly.length} hours)`);
  assert(aqData.dailyInsight.bestOutdoorWindow.length > 0, `Best outdoor activity window determined (${aqData.dailyInsight.bestOutdoorWindow})`);
  assert(aqData.dailyInsight.recommendedActions.length >= 2, 'Actionable protective recommendations generated');
  assert(aqData.current.dataType === 'Model-Based Atmospheric Estimation', 'Data provenance correctly labeled as Model-Based Atmospheric Estimation');

  // 4. Deterministic & AI Decision Guidance
  console.log('\n[TEST GROUP 4] AI Companion & Deterministic Rule Matrix');
  const detRecs = getDeterministicRecommendations('New Delhi', aqData.current, { sensitivity: 'asthma_allergies' });
  assert(detRecs.recommendations.length > 0, `Generated ${detRecs.recommendations.length} deterministic recommendations`);
  assert(detRecs.activitySafety.outdoorExercise !== undefined, 'Activity safety evaluation present');
  assert(detRecs.isDeterministicFallback === true, 'Explicitly tagged as deterministic rule fallback');

  const chatReply = await chatWithAICompanion(
    'Is it safe to go for a run right now?',
    'New Delhi',
    aqData.current
  );
  assert(chatReply.reply.length > 50, 'Chat companion generated non-empty, contextual reply');
  assert(chatReply.citations.length > 0, 'Citations provided in AI response');

  // 5. Smart Day Planner
  console.log('\n[TEST GROUP 5] Smart Day Planner Hourly Exposure Optimization');
  const plan = await generateDailyPlan({
    latitude: 28.6139,
    longitude: 77.2090,
    locationName: 'New Delhi',
    wakeTime: '06:30',
    commuteStartTime: '08:30',
    returnCommuteTime: '18:00',
    exercisePreference: 'morning',
    activityType: 'running',
  });
  assert(plan.schedule.length >= 4, `Plan generated ${plan.schedule.length} optimized timeline blocks`);
  assert(plan.bestExerciseWindow.length > 0, `Optimal exercise window: ${plan.bestExerciseWindow}`);
  assert(plan.schedule[0].actionableChecklist.length > 0, 'Actionable items checklist attached to slot');

  // 6. Eco Impact Tracker & Emission Factors
  console.log('\n[TEST GROUP 6] Eco Impact Tracker & Decarbonization Ledger');
  await connectDB();
  const logged = await logUserActivity('test-user-01', {
    activityType: 'public_transit',
    quantity: 20, // 20 km on public transit
    notes: 'Metro ride',
  });
  const expectedCo2 = 20 * EMISSION_FACTORS.public_transit.factorKgPerUnit;
  assert(Math.abs(logged.co2SavedKg - expectedCo2) < 0.05, `CO2 saved calculated accurately (${logged.co2SavedKg} kg vs expected ${expectedCo2} kg)`);

  const summary = await getUserImpactSummary('test-user-01');
  assert(summary.totalCo2SavedKg > 0, `Aggregated avoided CO2: ${summary.totalCo2SavedKg} kg`);
  assert(summary.weeklyTrend.length === 7, '7-day decarbonization trend aggregated');
  assert(summary.milestones.length > 0, 'Milestone badges computed');
  assert(summary.calculationAssumptions.disclaimer.includes('Scientific Distinction'), 'Scientific distinction disclaimer verified');

  console.log('\n════════════════════════════════════════════════════════════════');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('════════════════════════════════════════════════════════════════\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
