import { GoogleGenAI } from '@google/genai';
import { config } from '../config/index.js';
import { 
  AQIResult, 
  UserPreferences, 
  AIStructuredResponse, 
  AIRecommendationItem 
} from '../types/index.js';

let genAIClient: GoogleGenAI | null = null;
let lastApiKey: string | null = null;

function getClient(): GoogleGenAI | null {
  const currentKey = config.geminiApiKey?.trim();
  if (!currentKey) {
    return null;
  }
  if (!genAIClient || lastApiKey !== currentKey) {
    try {
      genAIClient = new GoogleGenAI({ apiKey: currentKey });
      lastApiKey = currentKey;
    } catch (e: any) {
      console.warn('[GeminiService] Failed to initialize GoogleGenAI client:', e.message);
      return null;
    }
  }
  return genAIClient;
}

// Model fallback cascade: tries preferred model, then stable available models
async function executeWithGeminiModel<T>(
  client: GoogleGenAI,
  operation: (model: string) => Promise<T>
): Promise<{ data: T; modelUsed: string }> {
  const primary = config.geminiModel || 'gemini-3.5-flash-lite';
  const candidates = [primary];
  if (!candidates.includes('gemini-3.5-flash-lite')) {
    candidates.push('gemini-3.5-flash-lite');
  }
  if (!candidates.includes('gemini-3.1-flash-lite')) {
    candidates.push('gemini-3.1-flash-lite');
  }
  if (!candidates.includes('gemini-3.5-flash')) {
    candidates.push('gemini-3.5-flash');
  }

  let lastError: any = null;
  for (const model of candidates) {
    try {
      const data = await operation(model);
      return { data, modelUsed: model };
    } catch (err: any) {
      lastError = err;
      // Do not log keys; only log model and high level error code/message
      console.warn(`[GeminiService] Model attempt '${model}' failed (${err.status || err.code || 'ERR'}): ${err.message?.slice(0, 120)}`);
    }
  }
  throw lastError;
}

const SYSTEM_INSTRUCTION = `
You are the BreatheWise AI Air Companion, a specialized environmental intelligence assistant.
Your mission is to help citizens, families, students, and workers understand urban air quality, make safer daily activity decisions, and adopt sustainable habits.

CRITICAL OPERATIONAL RULES:
1. Ground all answers in the factual air quality and pollutant readings provided in the context.
2. NEVER invent, hallucinate, or alter AQI measurements or pollutant figures.
3. MEDICAL GUARDRAIL: You are an environmental intelligence assistant, NOT a physician. Never diagnose conditions, prescribe medications, or replace medical advice. If asked about severe symptoms, advise consulting a certified healthcare professional.
4. TONE: Calm, objective, scientifically grounded, actionable, and non-alarmist.
5. EXPLAINABILITY: Always explain *why* a precaution is recommended (e.g., explaining how fine particles PM2.5 penetrate deep into alveolar tissue, or how thermal inversions trap surface ozone).
6. OUT-OF-DOMAIN STEERING: If the user asks an unrelated question outside environmental health, air quality, urban pollution, mobility, or climate sustainability, politely state your specialized role as BreatheWise Air Companion and steer them back to their location's air quality conditions.
7. When structured JSON output is requested, return valid JSON conforming to the schema without markdown codeblocks or preamble.
`;

export async function generateAIRecommendations(
  locationName: string,
  aqiData: AQIResult,
  userPreferences?: Partial<UserPreferences>
): Promise<AIStructuredResponse> {
  const client = getClient();

  if (!client) {
    console.info('[GeminiService] GEMINI_API_KEY is not configured. Serving deterministic rule-based intelligence.');
    return getDeterministicRecommendations(locationName, aqiData, userPreferences);
  }

  const prompt = `
Generate a structured environmental intelligence brief for the following context:
Location: ${locationName}
Modelled CPCB-Equivalent AQI: ${aqiData.aqi} (${aqiData.category})
Dominant Pollutant: ${aqiData.dominantPollutantName}
Breakdown:
${aqiData.breakdown.map((b) => `- ${b.name}: ${b.value} ${b.unit} (Sub-index: ${b.subIndex})`).join('\n')}

User Risk Profile:
- Sensitivity: ${userPreferences?.sensitivity || 'General Citizen'}
- Commute Mode: ${userPreferences?.commuteMode || 'Standard'}
- Preferred Exercise Time: ${userPreferences?.preferredExerciseTime || 'Flexible'}

Respond ONLY with a valid JSON object matching this TypeScript interface:
{
  "summary": "Short contextual overview of the day's air conditions and primary exposure drivers",
  "riskLevel": "low" | "moderate" | "high" | "very_high" | "severe",
  "recommendations": [
    {
      "title": "Actionable title",
      "reason": "Scientific rationale citing pollutant conditions",
      "priority": "low" | "medium" | "high" | "critical",
      "action": "Specific step to take",
      "category": "outdoor" | "indoor" | "commute" | "lifestyle"
    }
  ],
  "activitySafety": {
    "outdoorExercise": { "safe": boolean, "advice": "string" },
    "commute": { "safe": boolean, "advice": "string" },
    "childOutdoorPlay": { "safe": boolean, "advice": "string" },
    "indoorVentilation": { "safe": boolean, "advice": "string" }
  },
  "dataSource": "Open-Meteo & Gemini 2.5 Flash",
  "dataLimitations": [
    "Open-Meteo readings are atmospheric chemistry model forecasts (CAMS/ECMWF), not physical on-site station monitors.",
    "Indoor air predictions assume standard unsealed masonry housing without active HVAC HEPA."
  ]
}
`;

  try {
    const { data: response, modelUsed } = await executeWithGeminiModel(client, async (model) => {
      return await client.models.generateContent({
        model,
        contents: [
          { role: 'user', parts: [{ text: `${SYSTEM_INSTRUCTION}\n\n${prompt}` }] }
        ],
        config: {
          responseMimeType: 'application/json',
        },
      });
    });

    const text = response.text || '';
    const cleaned = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      ...parsed,
      dataSource: `Open-Meteo & Gemini AI (${modelUsed})`,
      isDeterministicFallback: false,
    };
  } catch (error: any) {
    console.warn('[GeminiService] Live Gemini generation failed. Activating deterministic fallback:', error.message?.slice(0, 100));
    return getDeterministicRecommendations(locationName, aqiData, userPreferences);
  }
}

export function isQueryOutOfDomain(message: string): boolean {
  const lower = message.toLowerCase();
  const unrelatedKeywords = [
    'poem', 'poetry', 'recipe', 'cook pasta', 'blockchain', 'bitcoin', 'crypto',
    'python code', 'javascript code', 'write code', 'movie', 'football', 'cricket score',
    'who won', 'sing a song', 'tell a joke'
  ];
  return unrelatedKeywords.some((kw) => lower.includes(kw));
}

export async function chatWithAICompanion(
  message: string,
  locationName: string,
  aqiData?: AQIResult,
  userPreferences?: Partial<UserPreferences>,
  chatHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<{ reply: string; isFallback: boolean; citations: string[]; source: 'Gemini AI' | 'Deterministic Rule Engine'; model?: string; isOutOfDomain?: boolean }> {
  const client = getClient();

  if (!client) {
    const fallbackResult = getDeterministicChatReply(message, locationName, aqiData, userPreferences);
    return {
      reply: fallbackResult.reply,
      isFallback: true,
      source: 'Deterministic Rule Engine',
      citations: [
        'Central Pollution Control Board (CPCB) National Air Quality Index Guidelines',
        'World Health Organization (WHO) 2021 Global Air Quality Guidelines',
      ],
      isOutOfDomain: fallbackResult.isOutOfDomain,
    };
  }

  const contextBlock = `
CURRENT ENVIRONMENTAL CONTEXT:
- City: ${locationName}
- Current Modelled CPCB-Equivalent AQI: ${aqiData ? `${aqiData.aqi} (${aqiData.category})` : 'Unavailable'}
- Dominant Pollutant: ${aqiData?.dominantPollutantName || 'General particulate matter'}
- Model Provider: ${aqiData?.dataSource || 'Open-Meteo CAMS Model Engine'}
- User Sensitivity Profile: ${userPreferences?.sensitivity || 'Standard adult'}
`;

  const contents = [
    ...chatHistory.slice(-4).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    { role: 'user', parts: [{ text: `Location Context: ${contextBlock}\n\nUser Question: ${message}` }] },
  ];

  try {
    const { data: response, modelUsed } = await executeWithGeminiModel(client, async (model) => {
      return await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
    });

    const reply = response.text || 'I analyzed the air quality conditions for your location. Please check your dashboard for full pollutant parameters.';

    return {
      reply,
      isFallback: false,
      source: 'Gemini AI',
      model: modelUsed,
      citations: [
        `Gemini AI Engine (${modelUsed})`,
        'Open-Meteo Atmospheric Chemistry Forecasting (CAMS/ECMWF)',
        'CPCB National Air Quality Index Guidelines (October 2014)',
      ],
      isOutOfDomain: isQueryOutOfDomain(message),
    };
  } catch (error: any) {
    console.warn('[GeminiService] Chat generation failed. Activating deterministic fallback:', error.message?.slice(0, 100));
    const fallbackResult = getDeterministicChatReply(message, locationName, aqiData, userPreferences);
    return {
      reply: fallbackResult.reply,
      isFallback: true,
      source: 'Deterministic Rule Engine',
      citations: [
        'CPCB National Air Quality Index Guidelines',
        'BreatheWise Deterministic Health Matrix',
      ],
      isOutOfDomain: fallbackResult.isOutOfDomain,
    };
  }
}

export function getDeterministicRecommendations(
  locationName: string,
  aqiData: AQIResult,
  userPreferences?: Partial<UserPreferences>
): AIStructuredResponse {
  const aqi = aqiData.aqi;
  const isHigh = aqi > 200;
  const isModerate = aqi > 100 && aqi <= 200;
  const isSevere = aqi > 400;

  let riskLevel: AIStructuredResponse['riskLevel'] = 'moderate';
  if (aqi <= 50) riskLevel = 'low';
  else if (aqi <= 100) riskLevel = 'moderate';
  else if (aqi <= 200) riskLevel = 'high';
  else if (aqi <= 300) riskLevel = 'very_high';
  else riskLevel = 'severe';

  const recs: AIRecommendationItem[] = [];

  if (isSevere) {
    recs.push({
      title: 'Halt all outdoor aerobic activity',
      reason: `AQI is at a dangerous level of ${aqi} dominated by ${aqiData.dominantPollutantName}. Deep respiration pulls high concentrations of particulates into lung alveoli.`,
      priority: 'critical',
      action: 'Keep children, seniors, and sensitive individuals strictly indoors with air purifiers active.',
      category: 'outdoor',
    });
    recs.push({
      title: 'Wear certified N95 or FFP2 respirator',
      reason: 'Standard cloth or surgical masks do not filter sub-2.5 micron particles.',
      priority: 'critical',
      action: 'Fit-test an N95 respirator if stepping outside is mandatory.',
      category: 'commute',
    });
  } else if (isHigh) {
    recs.push({
      title: 'Relocate cardio training indoors',
      reason: `High ${aqiData.dominantPollutantName} concentration elevates airway inflammation during high-ventilation workouts.`,
      priority: 'high',
      action: 'Shift running or cycling to indoor treadmill or bodyweight sessions.',
      category: 'outdoor',
    });
    recs.push({
      title: 'Seal doors and windows during traffic peaks',
      reason: 'Ambient pollutants infiltrate through loose seals between 7-10 AM and 6-9 PM.',
      priority: 'medium',
      action: 'Keep exterior openings closed; run ventilation or air purifier on low recirculation.',
      category: 'indoor',
    });
  } else if (isModerate) {
    recs.push({
      title: 'Schedule outdoor runs during mid-day',
      reason: 'Atmospheric boundary layers expand during mid-day sunlight, lowering surface particulate density.',
      priority: 'medium',
      action: 'Aim for morning sunlight or early afternoon for outdoor walks.',
      category: 'outdoor',
    });
    recs.push({
      title: 'Open windows for cross-ventilation',
      reason: 'Moderate outdoor conditions permit flushing indoor CO₂ and volatile organic compounds (VOCs).',
      priority: 'low',
      action: 'Open opposite windows for 25 minutes around noon.',
      category: 'indoor',
    });
  } else {
    recs.push({
      title: 'Optimal conditions for outdoor activities',
      reason: `Air quality in ${locationName} is ${aqiData.category} (AQI ${aqi}). Atmospheric particulate load is negligible.`,
      priority: 'low',
      action: 'Take full advantage of the outdoors for sports, jogging, and recreation.',
      category: 'outdoor',
    });
    recs.push({
      title: 'Full home fresh-air ventilation',
      reason: 'Outdoor air is cleaner than stagnant indoor environments.',
      priority: 'low',
      action: 'Keep windows open to naturally purge indoor radon and dust.',
      category: 'indoor',
    });
  }

  // Personalization based on sensitivity
  if (userPreferences?.sensitivity === 'asthma_allergies') {
    recs.push({
      title: 'Carry rescue bronchodilator & monitor peak flow',
      reason: 'Sensitized airways react hyperactively to minor ambient pollutant spikes.',
      priority: 'high',
      action: 'Keep prescribed maintenance inhalers easily accessible before transit.',
      category: 'lifestyle',
    });
  }

  return {
    summary: `Current ambient air in ${locationName} registers a Modelled CPCB-equivalent index of ${aqi} (${aqiData.category}), with ${aqiData.dominantPollutantName} as the primary constituent.`,
    riskLevel,
    recommendations: recs,
    activitySafety: {
      outdoorExercise: {
        safe: aqi <= 150,
        advice: aqi <= 150 ? 'Safe for outdoor workouts. Stay hydrated.' : 'Avoid high-intensity outdoor running. Switch to indoor fitness.',
      },
      commute: {
        safe: true,
        advice: aqi > 180 ? 'Wear an N95 mask and enable car AC internal recirculation mode.' : 'Standard commuting without special respiratory gear is acceptable.',
      },
      childOutdoorPlay: {
        safe: aqi <= 120,
        advice: aqi <= 120 ? 'Children can play outdoors safely.' : 'Limit children outdoor playtime; lungs are developing and inhale more air per kg of body weight.',
      },
      indoorVentilation: {
        safe: aqi <= 150,
        advice: aqi <= 150 ? 'Safe to open windows for cross-ventilation.' : 'Keep windows closed; use mechanical HEPA air filtration if available.',
      },
    },
    dataSource: 'BreatheWise Deterministic Health Matrix (CPCB Grounded)',
    dataLimitations: [
      'Generated using deterministic CPCB decision rules because live Gemini API key was not configured or call timed out.',
      'Derived from Open-Meteo atmospheric chemistry models.',
    ],
    isDeterministicFallback: true,
  };
}

export function getDeterministicChatReply(
  message: string,
  locationName: string,
  aqiData?: AQIResult,
  userPreferences?: Partial<UserPreferences>
): { reply: string; isOutOfDomain: boolean } {
  const lower = message.toLowerCase();
  const aqi = aqiData?.aqi || 110;
  const cat = aqiData?.category || 'Moderate';
  const dominant = aqiData?.dominantPollutantName || 'PM2.5';

  // Check for out-of-domain keywords
  const isOutOfDomain = isQueryOutOfDomain(message);

  if (isOutOfDomain) {
    return {
      reply: `I am the **BreatheWise AI Air Companion**, specialized in urban air quality intelligence, environmental health protection, and exposure mitigation.\n\nWhile I cannot assist with general creative writing or unrelated topics, I can help you understand the current air quality in **${locationName}** (Current Modelled AQI: **${aqi} - ${cat}**), suggest optimal outdoor exercise hours, recommend N95 mask types, or guide you on home air purification. How can I help you plan your exposure today?`,
      isOutOfDomain: true,
    };
  }

  if (lower.includes('jog') || lower.includes('run') || lower.includes('exercise') || lower.includes('workout')) {
    if (aqi <= 100) {
      return {
        reply: `Yes, current conditions in **${locationName}** are favorable! The Modelled CPCB AQI is **${aqi} (${cat})**, which poses low physiological risk for aerobic exercise. To maximize lung health, choose routes through green parks rather than busy traffic arteries.`,
        isOutOfDomain: false,
      };
    } else if (aqi <= 200) {
      return {
        reply: `You can exercise, but with caution. Air quality in **${locationName}** is currently **${cat} (AQI ${aqi})** with elevated **${dominant}**. We recommend lowering workout intensity, shifting to early afternoon when solar heating aids dispersion, or exercising indoors if you experience airway irritation.`,
        isOutOfDomain: false,
      };
    } else {
      return {
        reply: `It is **not recommended** to jog outdoors right now. In **${locationName}**, the Modelled AQI is **${aqi} (${cat})**. During intense aerobic workouts, minute ventilation can increase from 6 L/min to over 60 L/min, driving massive amounts of fine particulate matter directly into your bronchial passages. Consider an indoor workout session today.`,
        isOutOfDomain: false,
      };
    }
  }

  if (lower.includes('pm2.5') || lower.includes('pm 2.5') || lower.includes('what is pm')) {
    return {
      reply: `**PM2.5** refers to microscopic particulate matter with an aerodynamic diameter smaller than 2.5 micrometers—about 30 times finer than a strand of human hair. Because of their tiny size, these particles bypass nasal filtration and upper airway mucociliary clearance, penetrating deep into pulmonary alveoli and passing into systemic circulation. Common sources include vehicle combustion, industrial emissions, construction dust, and biomass burning. In ${locationName}, current PM2.5 sub-index is **${aqiData?.breakdown.find(b => b.pollutant === 'pm2_5')?.value || 'N/A'} µg/m³**.`,
      isOutOfDomain: false,
    };
  }

  if (lower.includes('smog') || lower.includes('prepare home') || lower.includes('indoor') || lower.includes('purifier')) {
    return {
      reply: `To protect your indoor air during elevated pollution episodes in **${locationName}**:\n\n1. **Seal exterior gaps**: Keep windows and exterior doors shut during morning and evening rush hours when thermal inversions trap pollutants near the ground.\n2. **Run HEPA Purifiers**: True HEPA filters capture 99.97% of particles down to 0.3 microns. Ensure the CADR (Clean Air Delivery Rate) matches your room volume.\n3. **Avoid indoor sources**: Minimize indoor incense, candles, and dry-sweeping (use damp microfiber mopping).\n4. **Kitchen exhaust**: Always run the range hood when frying or sautéing on gas stoves.\n\n*(Note: Recommendations are based on ambient atmospheric models and building physics; indoor air quality may vary without a dedicated room sensor).*`,
      isOutOfDomain: false,
    };
  }

  if (lower.includes('bike') || lower.includes('cycle') || lower.includes('commute')) {
    return {
      reply: `For bike and two-wheeler commuting in **${locationName}** (Current Modelled AQI: **${aqi}**):\n\n- **Respirator**: Wear a well-fitted **N95 or FFP2 mask**. Cloth masks provide less than 20% filtration for sub-micron exhaust particles.\n- **Route planning**: Avoid waiting directly behind diesel trucks and idling buses at intersections, where localized PM2.5 and NO₂ spikes can be 5–10× the ambient regional average.\n- **Pacing**: Maintain an easy cycling cadence to keep your respiration rate moderate.`,
      isOutOfDomain: false,
    };
  }

  return {
    reply: `In **${locationName}**, the current Modelled CPCB-Equivalent AQI is **${aqi} (${cat})**, with **${dominant}** as the primary driver.\n\nFor daily protection: ${aqi > 150 ? 'Consider an N95 mask for long outdoor commutes and shift vigorous sports indoors.' : 'Ambient conditions are relatively manageable today. Keep track of hourly fluctuations in your planner.'}\n\n*Feel free to ask me about safe workout timings, mask types, indoor air purification, or commuter precautions!*`,
    isOutOfDomain: false,
  };
}
