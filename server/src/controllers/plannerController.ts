import { Request, Response } from 'express';
import { generateDailyPlan, PlannerInput } from '../services/plannerService.js';

export async function handleGeneratePlan(req: Request, res: Response) {
  try {
    const body = req.body as PlannerInput;
    if (body.latitude === undefined || body.longitude === undefined) {
      return res.status(400).json({ success: false, error: 'latitude and longitude are required' });
    }

    const plan = await generateDailyPlan({
      latitude: body.latitude,
      longitude: body.longitude,
      locationName: body.locationName || 'Selected Location',
      wakeTime: body.wakeTime,
      commuteStartTime: body.commuteStartTime,
      returnCommuteTime: body.returnCommuteTime,
      exercisePreference: body.exercisePreference,
      activityType: body.activityType,
      sensitivity: body.sensitivity,
    });

    return res.json({ success: true, data: plan });
  } catch (error: any) {
    console.error('[PlannerController] Error generating plan:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
