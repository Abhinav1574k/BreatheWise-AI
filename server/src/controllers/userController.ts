import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { UserPreference } from '../models/UserPreference.js';
import { isDbConnected } from '../db/index.js';

const inMemoryProfiles = new Map<string, any>();
const inMemoryPreferences = new Map<string, any>();

// Seed default guest preference
inMemoryPreferences.set('guest-user-01', {
  userId: 'guest-user-01',
  sensitivity: 'none',
  preferredExerciseTime: 'morning',
  commuteMode: 'public_transit',
  householdProfile: {
    hasChildren: false,
    hasElderly: false,
    hasPets: false,
  },
  notificationSettings: {
    highPollutionAlert: true,
    dailyMorningBrief: true,
    thresholdAqi: 200,
  },
});

export async function handleGetUserProfile(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string) || 'guest-user-01';

    if (isDbConnected()) {
      const user = await User.findById(userId);
      if (user) return res.json({ success: true, data: user });
    }

    const cached = inMemoryProfiles.get(userId) || {
      _id: userId,
      name: 'Eco Citizen',
      email: 'guest@breathewise.ai',
      isGuest: true,
      savedLocations: [
        { name: 'New Delhi', latitude: 28.6139, longitude: 77.2090, isDefault: true },
        { name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946, isDefault: false },
      ],
      createdAt: new Date(),
    };

    return res.json({ success: true, data: cached });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleUpdateUserProfile(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.body.userId as string) || 'guest-user-01';
    const { name, savedLocations } = req.body;

    if (isDbConnected()) {
      const updated = await User.findByIdAndUpdate(userId, { name, savedLocations }, { new: true, upsert: true });
      return res.json({ success: true, data: updated });
    }

    const current = inMemoryProfiles.get(userId) || { _id: userId, email: 'guest@breathewise.ai', isGuest: true };
    const updated = { ...current, name: name || current.name, savedLocations: savedLocations || current.savedLocations };
    inMemoryProfiles.set(userId, updated);
    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleGetUserPreferences(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string) || 'guest-user-01';

    if (isDbConnected()) {
      const pref = await UserPreference.findOne({ userId });
      if (pref) return res.json({ success: true, data: pref });
    }

    const pref = inMemoryPreferences.get(userId) || inMemoryPreferences.get('guest-user-01');
    return res.json({ success: true, data: pref });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleUpdateUserPreferences(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.body.userId as string) || 'guest-user-01';
    const body = req.body;

    if (isDbConnected()) {
      const updated = await UserPreference.findOneAndUpdate(
        { userId },
        { ...body, userId },
        { new: true, upsert: true }
      );
      return res.json({ success: true, data: updated });
    }

    const current = inMemoryPreferences.get(userId) || inMemoryPreferences.get('guest-user-01');
    const updated = { ...current, ...body, userId };
    inMemoryPreferences.set(userId, updated);
    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
