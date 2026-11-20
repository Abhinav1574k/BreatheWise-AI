import { Request, Response } from 'express';
import { CommunityReport, ICommunityReport } from '../models/CommunityReport.js';
import { isDbConnected } from '../db/index.js';
import { CommunityReportInput } from '../types/index.js';

// In-memory reports fallback
const inMemoryReports: Array<ICommunityReport & { _id: string }> = [
  {
    _id: 'rep-01',
    title: 'Uncovered Demolition Dust at Outer Ring Road',
    pollutionType: 'dust_construction',
    description: 'Ongoing commercial demolition without water misting curtains. Dense coarse particulate cloud drifting towards residential blocks.',
    locationName: 'Outer Ring Road, Block 4',
    latitude: 28.6289,
    longitude: 77.2185,
    severity: 'high',
    reporterAlias: 'EcoAdvocate_99',
    status: 'citizen_reported',
    upvotes: 24,
    createdAt: new Date(Date.now() - 3600000 * 4),
  } as any,
  {
    _id: 'rep-02',
    title: 'Open Leaf & Waste Burning in Public Park',
    pollutionType: 'garbage_burning',
    description: 'Piles of dry leaves and plastic wrappers ignited near park jogging track, emitting pungent acrid smoke.',
    locationName: 'Sector 15 Community Park',
    latitude: 28.5921,
    longitude: 77.2341,
    severity: 'critical',
    reporterAlias: 'CleanBreatheUser',
    status: 'community_verified',
    upvotes: 42,
    createdAt: new Date(Date.now() - 3600000 * 12),
  } as any,
  {
    _id: 'rep-03',
    title: 'Heavy Diesel Freight Idling near Metro Station',
    pollutionType: 'vehicle_idling',
    description: 'Over 8 logistics trucks running idling engines while queuing for warehouse access during morning hours.',
    locationName: 'Metro Depot Junction',
    latitude: 19.0825,
    longitude: 72.8845,
    severity: 'medium',
    reporterAlias: 'TransitRider',
    status: 'citizen_reported',
    upvotes: 11,
    createdAt: new Date(Date.now() - 3600000 * 18),
  } as any,
];

export async function handleGetCommunityInsights(_req: Request, res: Response) {
  const challenges = [
    {
      id: 'chal-01',
      title: '7-Day Car-Free Metro & Cycle Challenge',
      description: 'Switch at least 3 daily trips to public transit, cycling, or pedestrian mobility to reduce corridor exhaust.',
      participants: 412,
      targetCo2AvoidedKg: 2000,
      currentCo2AvoidedKg: 1340,
      daysLeft: 4,
      badge: 'Urban Clean Transit Star',
    },
    {
      id: 'chal-02',
      title: 'Household Kitchen IAQ & Hood Hygiene',
      description: 'Commit to running stove exhaust range hoods for 5 minutes post-cooking to eliminate aerosolized oil PM2.5.',
      participants: 285,
      targetCo2AvoidedKg: 500,
      currentCo2AvoidedKg: 395,
      daysLeft: 8,
      badge: 'Indoor Pure Air Champion',
    },
    {
      id: 'chal-03',
      title: 'Citizen Smog & Dust Hotspot Audit',
      description: 'Spot and photograph non-compliant open debris or garbage incineration in your municipal ward.',
      participants: 198,
      targetCo2AvoidedKg: 800,
      currentCo2AvoidedKg: 560,
      daysLeft: 11,
      badge: 'Civic Environmental Inspector',
    },
  ];

  const educationTopics = [
    {
      id: 'edu-01',
      title: 'Understanding Thermal Inversions: Why Winter Smog Stays Trapped',
      readTime: '3 min read',
      tag: 'Atmospheric Physics',
      summary: 'Cold ground temperatures overnight prevent vertical air convection, trapping exhaust gases below a warm cap of air until mid-day solar heating breaks the boundary.',
    },
    {
      id: 'edu-02',
      title: 'CPCB NAQI vs. US EPA AQI: What Is the Difference?',
      readTime: '4 min read',
      tag: 'Standards & Science',
      summary: 'While US EPA uses a 24-hr PM2.5 standard of 35 µg/m³ for AQI 100, Indian CPCB sets Satisfactory up to 60 µg/m³, reflecting differing epidemiological baselines.',
    },
    {
      id: 'edu-03',
      title: 'HEPA Filters, Carbon Scrubbers & CADR Explained',
      readTime: '5 min read',
      tag: 'Indoor IAQ',
      summary: 'Why CADR (Clean Air Delivery Rate) matters more than advertised square footage, and why ionizers producing ozone should be avoided in residential spaces.',
    },
  ];

  return res.json({
    success: true,
    data: {
      challenges,
      educationTopics,
      communityStats: {
        activeCitizens: 3820,
        reportsFiledThisMonth: 147,
        verifiedHotspots: 89,
        collectiveCo2SavedKg: 14250,
      },
    },
  });
}

export async function handleGetReports(_req: Request, res: Response) {
  try {
    if (isDbConnected()) {
      const reports = await CommunityReport.find().sort({ createdAt: -1 }).limit(30);
      if (reports.length > 0) {
        return res.json({ success: true, data: reports });
      }
    }
    return res.json({ success: true, data: inMemoryReports });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleCreateReport(req: Request, res: Response) {
  try {
    const body = req.body as CommunityReportInput;
    if (!body.title || !body.pollutionType || !body.description || !body.locationName) {
      return res.status(400).json({ success: false, error: 'Title, pollutionType, description, and locationName are required' });
    }

    const reportData = {
      title: body.title,
      pollutionType: body.pollutionType,
      description: body.description,
      locationName: body.locationName,
      latitude: body.latitude || 28.6139,
      longitude: body.longitude || 77.2090,
      severity: body.severity || 'medium',
      reporterAlias: body.reporterAlias || 'Citizen Observer',
      status: 'citizen_reported' as const,
      upvotes: 1,
    };

    if (isDbConnected()) {
      const created = await CommunityReport.create(reportData);
      return res.json({ success: true, data: created });
    }

    const memCreated = {
      ...reportData,
      _id: `rep-${Date.now()}`,
      createdAt: new Date(),
    };
    inMemoryReports.unshift(memCreated as any);
    return res.json({ success: true, data: memCreated });
  } catch (error: any) {
    console.error('[CommunityController] Error creating report:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleUpvoteReport(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const updated = await CommunityReport.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true });
      if (updated) return res.json({ success: true, data: updated });
    }

    const found = inMemoryReports.find((r) => r._id === id);
    if (found) {
      found.upvotes += 1;
      return res.json({ success: true, data: found });
    }

    return res.status(404).json({ success: false, error: 'Report not found' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
