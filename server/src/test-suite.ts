import { 
  calculateSubIndex, 
  calculateCpcbAQI, 
  getAQICategory, 
  fetchAirQualityData,
  CPCB_BREAKPOINTS 
} from './services/airQualityService.js';
import { searchLocations, reverseGeocode, getDefaultPresets } from './services/locationService.js';
import { 
  generateAIRecommendations, 
  chatWithAICompanion, 
  getDeterministicRecommendations,
  getDeterministicChatReply 
} from './services/geminiService.js';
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

  // 1. CPCB Breakpoints and 8-Pollutant NAQI Formula
  console.log('\n[TEST GROUP 1] Official CPCB 8-Pollutant Breakpoints & Sub-Index Calculations');
  assert(CPCB_BREAKPOINTS.pm2_5 !== undefined, 'PM2.5 breakpoints defined');
  assert(CPCB_BREAKPOINTS.pm10 !== undefined, 'PM10 breakpoints defined');
  assert(CPCB_BREAKPOINTS.nitrogen_dioxide !== undefined, 'NO2 breakpoints defined');
  assert(CPCB_BREAKPOINTS.sulphur_dioxide !== undefined, 'SO2 breakpoints defined');
  assert(CPCB_BREAKPOINTS.carbon_monoxide !== undefined, 'CO breakpoints defined');
  assert(CPCB_BREAKPOINTS.ozone !== undefined, 'Ozone breakpoints defined');
  assert(CPCB_BREAKPOINTS.ammonia !== undefined, 'Ammonia (NH3) breakpoints defined');
  assert(CPCB_BREAKPOINTS.lead !== undefined, 'Lead (Pb) breakpoints defined');

  const pm25SubGood = calculateSubIndex('pm2_5', 15);
  assert(pm25SubGood >= 0 && pm25SubGood <= 50, `PM2.5 = 15 µg/m³ produces Good sub-index (${pm25SubGood})`);

  const pm25SubPoor = calculateSubIndex('pm2_5', 105);
  assert(pm25SubPoor >= 201 && pm25SubPoor <= 300, `PM2.5 = 105 µg/m³ produces Poor sub-index (${pm25SubPoor})`);

  const pm25SubSevere = calculateSubIndex('pm2_5', 280);
  assert(pm25SubSevere >= 401, `PM2.5 = 280 µg/m³ produces Severe sub-index (${pm25SubSevere})`);

  const nh3Sub = calculateSubIndex('ammonia', 300); // 201-400 -> 51-100
  assert(nh3Sub >= 51 && nh3Sub <= 100, `NH3 = 300 µg/m³ produces Satisfactory sub-index (${nh3Sub})`);

  const pbSub = calculateSubIndex('lead', 2.5); // 2.1-3.0 -> 201-300
  assert(pbSub >= 201 && pbSub <= 300, `Lead = 2.5 µg/m³ produces Poor sub-index (${pbSub})`);

  // 2. Official CPCB Minimum Qualification Logic
  console.log('\n[TEST GROUP 2] CPCB Minimum Qualification Criteria');
  // Scenario A: Standard 6 pollutants with PM2.5 -> Qualified
  const standardQual = calculateCpcbAQI({
    pm2_5: 75,
    pm10: 140,
    nitrogen_dioxide: 45,
    sulphur_dioxide: 20,
    carbon_monoxide: 1.5,
    ozone: 60,
  });
  assert(standardQual.cpcbQualified === true, 'Dataset with 6 pollutants including PM2.5 qualifies under CPCB standard');

  // Scenario B: Only 1 pollutant -> Not qualified (CPCB requires >= 3)
  const singlePollutant = calculateCpcbAQI({
    nitrogen_dioxide: 55,
  });
  assert(singlePollutant.cpcbQualified === false, 'Dataset with only 1 pollutant correctly flagged as NOT CPCB qualified');
  assert(singlePollutant.qualificationNote?.includes('at least 3') === true, 'Explanatory qualification note provided');

  // Scenario C: 3 pollutants but NO particulate (PM2.5/PM10 missing) -> Not qualified
  const noParticulate = calculateCpcbAQI({
    nitrogen_dioxide: 55,
    sulphur_dioxide: 25,
    carbon_monoxide: 1.1,
  });
  assert(noParticulate.cpcbQualified === false, 'Dataset with 3 gases but no particulate correctly rejected from official CPCB status');

  // 3. Location Engine & Geocoding
  console.log('\n[TEST GROUP 3] Location Engine & Search');
  const presets = getDefaultPresets();
  assert(presets.length >= 8, `Default presets available (${presets.length} presets)`);
  assert(presets.some((p) => p.name === 'New Delhi'), 'New Delhi preset present');
  assert(presets.some((p) => p.name === 'Mumbai'), 'Mumbai preset present');
  assert(presets.some((p) => p.name === 'Bengaluru'), 'Bengaluru preset present');

  const searchResults = await searchLocations('Bengaluru');
  assert(searchResults.length > 0, `Search for 'Bengaluru' returns ${searchResults.length} candidates`);

  const revGeo = await reverseGeocode(28.6139, 77.2090);
  assert(revGeo.latitude === 28.6139 && revGeo.longitude === 77.2090, 'Reverse geocode returns valid coordinate entity');

  // 4. Geographic Bounds & Atmospheric Telemetry (Open-Meteo)
  console.log('\n[TEST GROUP 4] Coordinate Boundary Validation & Atmospheric Telemetry');
  let rejectedOutOfBounds = false;
  try {
    await fetchAirQualityData(999, 999, 'Invalid');
  } catch (err: any) {
    rejectedOutOfBounds = true;
  }
  assert(rejectedOutOfBounds, 'Physically out-of-bounds coordinates (999, 999) rejected');

  const aqData = await fetchAirQualityData(28.6139, 77.2090, 'New Delhi');
  assert(aqData.current.aqi > 0, `Modelled CPCB AQI fetched and calculated (${aqData.current.aqi} - ${aqData.current.category})`);
  assert(aqData.hourly.length === 24, `24-hour diurnal forecast points generated (${aqData.hourly.length} hours)`);
  assert(aqData.dailyInsight.bestOutdoorWindow.length > 0, `Best outdoor activity window determined (${aqData.dailyInsight.bestOutdoorWindow})`);
  assert(aqData.current.standard === 'MODELLED_CPCB_NAQI', 'Standard correctly stamped as MODELLED_CPCB_NAQI');
  assert(aqData.current.dataType === 'Model-Based Atmospheric Estimation', 'Data provenance accurately labeled as Model-Based Atmospheric Estimation');

  // 5. Deterministic AI & Out-of-Domain Guardrails
  console.log('\n[TEST GROUP 5] AI Companion & Out-of-Domain Guardrails');
  const detRecs = getDeterministicRecommendations('New Delhi', aqData.current, { sensitivity: 'asthma_allergies' });
  assert(detRecs.recommendations.length > 0, `Generated ${detRecs.recommendations.length} deterministic recommendations`);
  assert(detRecs.isDeterministicFallback === true, 'Explicitly tagged as deterministic rule fallback');

  // Test relevant environmental question
  const runningChat = await chatWithAICompanion(
    'Is it safe to go for a run right now?',
    'New Delhi',
    aqData.current
  );
  assert(runningChat.reply.length > 50, 'Environmental run query answered with contextual advice');
  assert(runningChat.isOutOfDomain === false, 'Legitimate air query correctly classified in-domain');

  // Test unrelated out-of-domain question
  const unrelatedChat = getDeterministicChatReply('Write a poem about cryptocurrency', 'New Delhi', aqData.current);
  assert(unrelatedChat.isOutOfDomain === true, 'Unrelated creative query correctly flagged as out-of-domain');
  assert(unrelatedChat.reply.includes('BreatheWise AI Air Companion'), 'Out-of-domain reply politely guides user back to environmental mission');

  // 6. Smart Day Planner with Different Exercise Windows
  console.log('\n[TEST GROUP 6] Smart Day Planner Exposure Optimization');
  const morningPlan = await generateDailyPlan({
    latitude: 28.6139,
    longitude: 77.2090,
    locationName: 'New Delhi',
    exercisePreference: 'morning',
    activityType: 'running',
  });
  assert(morningPlan.schedule.some((s) => s.id === 'plan_morning_workout'), 'Morning workout slot generated for morning preference');

  const eveningPlan = await generateDailyPlan({
    latitude: 28.6139,
    longitude: 77.2090,
    locationName: 'New Delhi',
    exercisePreference: 'evening',
    activityType: 'cycling',
  });
  assert(eveningPlan.schedule.some((s) => s.id === 'plan_evening_workout'), 'Evening workout slot generated for evening preference');
  assert(eveningPlan.schedule.some((s) => s.title.toLowerCase().includes('cycling')), 'Activity type accurately reflected in schedule slot title');

  // 7. Eco Impact Tracker & Carbon Offsets
  console.log('\n[TEST GROUP 7] Eco Impact Tracker & Decarbonization Ledger');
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
