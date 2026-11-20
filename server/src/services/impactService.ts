import { UserActivity, IUserActivity } from '../models/UserActivity.js';
import { isDbConnected } from '../db/index.js';
import { ActivityLogInput, ActivityImpactResult } from '../types/index.js';

// In-memory fallback if Mongo is not running
const inMemoryActivities: ActivityImpactResult[] = [
  {
    id: 'seed-1',
    activityType: 'public_transit',
    quantity: 14,
    unit: 'km',
    co2SavedKg: 1.96,
    equivalentTrees: 0.09,
    calculationMethod: 'ARAI/CPCB Benchmark: 140g CO₂e/km saved over single-occupancy passenger car.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'seed-2',
    activityType: 'cycling',
    quantity: 6,
    unit: 'km',
    co2SavedKg: 1.02,
    equivalentTrees: 0.05,
    calculationMethod: 'Zero tailpipe emission vs. 170g CO₂e/km baseline internal combustion car.',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'seed-3',
    activityType: 'remote_work',
    quantity: 1,
    unit: 'day',
    co2SavedKg: 3.4,
    equivalentTrees: 0.16,
    calculationMethod: 'Avoided average 20km urban round-trip car commute (170g CO₂e/km).',
    createdAt: new Date().toISOString(),
  },
];

export interface ImpactSummary {
  totalCo2SavedKg: number;
  totalActivitiesCount: number;
  totalEquivalentTrees: number;
  weeklyTrend: Array<{ day: string; co2SavedKg: number; count: number }>;
  activityBreakdown: Array<{ type: string; label: string; count: number; co2SavedKg: number; percentage: number }>;
  milestones: Array<{ title: string; targetKg: number; achieved: boolean; icon: string }>;
  calculationAssumptions: {
    baselineCarFactor: string;
    metroFactor: string;
    busFactor: string;
    treeAbsorptionAnnual: string;
    disclaimer: string;
  };
}

export const EMISSION_FACTORS: Record<string, { factorKgPerUnit: number; unit: string; description: string }> = {
  public_transit: {
    factorKgPerUnit: 0.14, // 140g CO2e saved per km vs standard petrol car
    unit: 'km',
    description: 'Shared bus/metro transit replacing single-occupancy vehicle travel (140g CO₂e/km avoided).',
  },
  cycling: {
    factorKgPerUnit: 0.17, // 170g CO2e saved per km
    unit: 'km',
    description: 'Active zero-emission cycling replacing urban internal combustion car travel (170g CO₂e/km avoided).',
  },
  walking: {
    factorKgPerUnit: 0.17, // 170g CO2e saved per km
    unit: 'km',
    description: 'Pedestrian mobility replacing short vehicle trips (170g CO₂e/km avoided).',
  },
  carpooling: {
    factorKgPerUnit: 0.085, // 85g CO2e saved per km (half shared)
    unit: 'km',
    description: 'Shared multi-passenger commute dividing fuel and lifecycle emissions (85g CO₂e/km avoided).',
  },
  remote_work: {
    factorKgPerUnit: 3.4, // Avoided 20km round-trip car commute
    unit: 'days',
    description: 'Avoided 20km round-trip peak-hour motor vehicle commute (3.4 kg CO₂e/day avoided).',
  },
  tree_planted: {
    factorKgPerUnit: 21.77, // Mature tree absorbs ~21.8 kg CO2/year
    unit: 'trees',
    description: 'Urban reforestation carbon absorption (EPA/USDA estimated annual sequestration per mature tree).',
  },
  energy_conservation: {
    factorKgPerUnit: 0.71, // 0.71 kg CO2e / kWh in Indian coal-heavy grid
    unit: 'kWh',
    description: 'Avoided grid electricity consumption (Central Electricity Authority grid factor: 0.71 kg CO₂e/kWh).',
  },
};

export async function logUserActivity(userId: string, input: ActivityLogInput): Promise<ActivityImpactResult> {
  const factorInfo = EMISSION_FACTORS[input.activityType] || EMISSION_FACTORS.public_transit;
  const co2SavedKg = Math.round(input.quantity * factorInfo.factorKgPerUnit * 100) / 100;
  // 1 mature tree absorbs ~21.77 kg CO2 / year
  const equivalentTrees = Math.round((co2SavedKg / 21.77) * 1000) / 1000;

  if (isDbConnected()) {
    try {
      const created = await UserActivity.create({
        userId,
        activityType: input.activityType,
        quantity: input.quantity,
        unit: factorInfo.unit,
        co2SavedKg,
        equivalentTrees,
        calculationMethod: factorInfo.description,
        notes: input.notes,
      });

      return {
        id: created._id.toString(),
        activityType: created.activityType,
        quantity: created.quantity,
        unit: created.unit,
        co2SavedKg: created.co2SavedKg,
        equivalentTrees: created.equivalentTrees,
        calculationMethod: created.calculationMethod,
        createdAt: created.createdAt.toISOString(),
      };
    } catch (e: any) {
      console.warn('[ImpactService] Failed to write to MongoDB, falling back to memory store:', e.message);
    }
  }

  const memoryResult: ActivityImpactResult = {
    id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    activityType: input.activityType,
    quantity: input.quantity,
    unit: factorInfo.unit,
    co2SavedKg,
    equivalentTrees,
    calculationMethod: factorInfo.description,
    createdAt: new Date().toISOString(),
  };

  inMemoryActivities.unshift(memoryResult);
  return memoryResult;
}

export async function getUserImpactSummary(userId: string): Promise<ImpactSummary> {
  let allActivities: ActivityImpactResult[] = [];

  if (isDbConnected()) {
    try {
      const docs = await UserActivity.find({ userId }).sort({ createdAt: -1 });
      allActivities = docs.map((d) => ({
        id: d._id.toString(),
        activityType: d.activityType,
        quantity: d.quantity,
        unit: d.unit,
        co2SavedKg: d.co2SavedKg,
        equivalentTrees: d.equivalentTrees,
        calculationMethod: d.calculationMethod,
        createdAt: d.createdAt.toISOString(),
      }));
    } catch (e) {
      console.warn('[ImpactService] DB find error:', e);
    }
  }

  if (allActivities.length === 0) {
    allActivities = inMemoryActivities;
  }

  const totalCo2SavedKg = Math.round(allActivities.reduce((sum, a) => sum + a.co2SavedKg, 0) * 100) / 100;
  const totalActivitiesCount = allActivities.length;
  const totalEquivalentTrees = Math.round((totalCo2SavedKg / 21.77) * 100) / 100;

  // Build 7-day weekly trend
  const daysMap: Record<string, { co2: number; count: number }> = {};
  const dayLabels: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString('en-US', { weekday: 'short' });
    dayLabels.push(key);
    daysMap[key] = { co2: 0, count: 0 };
  }

  allActivities.forEach((act) => {
    const actDate = new Date(act.createdAt);
    const diffDays = Math.floor((Date.now() - actDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 6) {
      const key = actDate.toLocaleDateString('en-US', { weekday: 'short' });
      if (daysMap[key]) {
        daysMap[key].co2 += act.co2SavedKg;
        daysMap[key].count += 1;
      }
    }
  });

  const weeklyTrend = dayLabels.map((day) => ({
    day,
    co2SavedKg: Math.round(daysMap[day].co2 * 100) / 100,
    count: daysMap[day].count,
  }));

  // Activity breakdown
  const typeMap: Record<string, { count: number; co2: number; label: string }> = {
    public_transit: { count: 0, co2: 0, label: 'Public Transit' },
    cycling: { count: 0, co2: 0, label: 'Cycling' },
    walking: { count: 0, co2: 0, label: 'Walking' },
    carpooling: { count: 0, co2: 0, label: 'Carpooling' },
    remote_work: { count: 0, co2: 0, label: 'Remote Work' },
    tree_planted: { count: 0, co2: 0, label: 'Trees Planted' },
    energy_conservation: { count: 0, co2: 0, label: 'Energy Saved' },
  };

  allActivities.forEach((act) => {
    if (typeMap[act.activityType]) {
      typeMap[act.activityType].count += 1;
      typeMap[act.activityType].co2 += act.co2SavedKg;
    }
  });

  const activityBreakdown = Object.entries(typeMap).map(([type, data]) => ({
    type,
    label: data.label,
    count: data.count,
    co2SavedKg: Math.round(data.co2 * 100) / 100,
    percentage: totalCo2SavedKg > 0 ? Math.round((data.co2 / totalCo2SavedKg) * 100) : 0,
  }));

  // Milestones
  const milestones = [
    { title: 'First Green Commute', targetKg: 1, achieved: totalCo2SavedKg >= 1, icon: 'Award' },
    { title: 'Air Protector (10 kg CO₂ Saved)', targetKg: 10, achieved: totalCo2SavedKg >= 10, icon: 'ShieldCheck' },
    { title: 'Forest Guardian (25 kg CO₂ Saved)', targetKg: 25, achieved: totalCo2SavedKg >= 25, icon: 'TreePine' },
    { title: 'Climate Pioneer (50 kg CO₂ Saved)', targetKg: 50, achieved: totalCo2SavedKg >= 50, icon: 'Zap' },
    { title: 'Century Champion (100 kg CO₂ Saved)', targetKg: 100, achieved: totalCo2SavedKg >= 100, icon: 'Crown' },
  ];

  return {
    totalCo2SavedKg,
    totalActivitiesCount,
    totalEquivalentTrees,
    weeklyTrend,
    activityBreakdown,
    milestones,
    calculationAssumptions: {
      baselineCarFactor: '170 g CO₂e/km (Indian ARAI / US EPA average passenger vehicle benchmark)',
      metroFactor: '28 g CO₂e/passenger-km (Indian Electric Grid CEA Average)',
      busFactor: '45 g CO₂e/passenger-km (Urban Mass Transit)',
      treeAbsorptionAnnual: '21.77 kg CO₂/tree/year (USDA Forest Service)',
      disclaimer: 'Scientific Distinction: Estimated avoided emissions measure personal greenhouse gas mitigation. Personal actions contribute to cumulative regional decarbonization, but are not equated directly with a single-day localized ambient AQI reduction, which is governed by macro-scale regional emissions, topography, and meteorological dispersal.',
    },
  };
}
