import { Request, Response } from 'express';
import { logUserActivity, getUserImpactSummary } from '../services/impactService.js';
import { ActivityLogInput } from '../types/index.js';

export async function handleLogActivity(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.body.userId as string) || 'guest-user-01';
    const { activityType, quantity, notes } = req.body as ActivityLogInput;

    if (!activityType || typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ success: false, error: 'Valid activityType and positive quantity are required' });
    }

    const result = await logUserActivity(userId, { activityType, quantity, notes });
    return res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('[ImpactController] Error logging activity:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleGetImpactSummary(req: Request, res: Response) {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string) || 'guest-user-01';
    const summary = await getUserImpactSummary(userId);
    return res.json({ success: true, data: summary });
  } catch (error: any) {
    console.error('[ImpactController] Error getting summary:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
