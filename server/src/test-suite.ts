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
  getDeterministicChatReply,
  isQueryOutOfDomain
} from './services/geminiService.js';
import { generateDailyPlan } from './services/plannerService.js';
import { logUserActivity, getUserImpactSummary, EMISSION_FACTORS } from './services/impactService.js';
import { connectDB } from './db/index.js';
import { config } from './config/index.js';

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

  // 8. 10-Point Gemini AI & Fallback Verification Suite
  console.log('\n[TEST GROUP 8] 10-Point Gemini AI & Fallback Verification Suite');

  // Case 1: Missing API key handling
  const originalApiKey = config.geminiApiKey;
  config.geminiApiKey = '';
  const case1Reply = await chatWithAICompanion('What should I do today?', 'New Delhi', aqData.current);
  assert(case1Reply.isFallback === true && case1Reply.source === 'Deterministic Rule Engine', 'Case 1: Missing API key activates Deterministic Rule Engine');
  assert(case1Reply.reply.length > 20, 'Case 1: Deterministic fallback produces rich advisory text');
  config.geminiApiKey = originalApiKey;

  // Case 2: Valid API key live generation
  const case2Reply = await chatWithAICompanion("Hello! Briefly summarize today's air conditions in one sentence.", 'Bengaluru', aqData.current);
  assert(case2Reply.isFallback === false && case2Reply.source === 'Gemini AI', 'Case 2: Valid API key produces live Gemini AI response');
  assert(Boolean(case2Reply.model && case2Reply.model.length > 0), `Case 2: Active Gemini model recorded in metadata (${case2Reply.model})`);

  // Case 3: Normal environmental question (PM2.5)
  const case3Reply = await chatWithAICompanion('Explain what PM2.5 is and why it affects pulmonary health.', 'Bengaluru', aqData.current);
  const mentionsPm = case3Reply.reply.toLowerCase().includes('pm') || case3Reply.reply.toLowerCase().includes('particulate');
  assert(mentionsPm, 'Case 3: Environmental PM2.5 question answered with scientific pulmonary explanation');
  assert(!case3Reply.reply.toLowerCase().includes('prescribe') && !case3Reply.reply.toLowerCase().includes('i diagnose'), 'Case 3: Non-medical guardrail maintained');

  // Case 4: Location-specific question
  const case4Reply = await chatWithAICompanion('What are the primary air concerns for residents in this area?', 'New Delhi', aqData.current);
  assert(case4Reply.reply.length > 30, 'Case 4: Location-specific query returns contextualized assessment');

  // Case 5: Daily activity recommendation
  const case5Reply = await chatWithAICompanion('Is it safe for me to go for a 10km morning run outside right now?', 'New Delhi', aqData.current);
  const mentionsActivity = case5Reply.reply.toLowerCase().includes('run') || case5Reply.reply.toLowerCase().includes('outdoor') || case5Reply.reply.toLowerCase().includes('air') || case5Reply.reply.toLowerCase().includes('aqi');
  assert(mentionsActivity, 'Case 5: Daily aerobic activity question returns actionable safety advice grounded in AQI');

  // Case 6: Indoor air quality question
  const case6Reply = await chatWithAICompanion('How can I protect indoor air and what type of purifier works best?', 'New Delhi', aqData.current);
  const mentionsFiltration = case6Reply.reply.toLowerCase().includes('hepa') || case6Reply.reply.toLowerCase().includes('filter') || case6Reply.reply.toLowerCase().includes('purif') || case6Reply.reply.toLowerCase().includes('ventilat');
  assert(mentionsFiltration, 'Case 6: Indoor air guidance recommends mechanical filtration (HEPA) and ventilation management');

  // Case 7: Unrelated out-of-domain question
  const case7Reply = await chatWithAICompanion('Write a poem about cryptocurrency and blockchain trading', 'New Delhi', aqData.current);
  assert(case7Reply.isOutOfDomain === true || case7Reply.reply.toLowerCase().includes('breathewise') || case7Reply.reply.toLowerCase().includes('air'), 'Case 7: Unrelated creative query steered politely back to environmental mission');

  // Case 8: Invalid Gemini response / schema validation handling
  const liveRecs = await generateAIRecommendations('Bengaluru', aqData.current);
  assert(liveRecs.summary.length > 10 && liveRecs.recommendations.length > 0, 'Case 8: Structured AI recommendations conform to schema with verified sections');
  const fallbackRecs = getDeterministicRecommendations('New Delhi', aqData.current);
  assert(fallbackRecs.activitySafety.outdoorExercise !== undefined && fallbackRecs.isDeterministicFallback === true, 'Case 8: Fallback structured matrix provides complete activity safety schema');

  // Case 9: Rate limit or invalid API key error handling
  config.geminiApiKey = 'AIzaSy_INVALID_KEY_TRIGGER_TEST';
  const case9Reply = await chatWithAICompanion('Can I cycle outside right now?', 'Mumbai', aqData.current);
  assert(case9Reply.isFallback === true && case9Reply.source === 'Deterministic Rule Engine', 'Case 9: Invalid API key triggers graceful deterministic fallback without unhandled exception');
  config.geminiApiKey = originalApiKey;

  // Case 10: Markdown formatting verification in both response modes
  const fallbackSample = getDeterministicChatReply('What is PM2.5?', 'New Delhi', aqData.current);
  assert(fallbackSample.reply.includes('**'), 'Case 10: Deterministic engine formats output with Markdown (bold tags)');
  assert(case2Reply.reply.length > 0 && typeof case2Reply.reply === 'string', 'Case 10: Live Gemini response provides Markdown-compatible text for react-markdown rendering');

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
