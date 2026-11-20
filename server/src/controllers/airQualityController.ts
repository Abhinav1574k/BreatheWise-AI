import { Request, Response } from 'express';
import { fetchAirQualityData } from '../services/airQualityService.js';

export async function getCurrentAirQuality(req: Request, res: Response) {
  try {
    const lat = parseFloat(req.query.lat as string) || 28.6139; // Default New Delhi
    const lon = parseFloat(req.query.lon as string) || 77.2090;
    const name = (req.query.name as string) || 'New Delhi';
    const country = (req.query.country as string) || 'India';
    const state = req.query.state as string | undefined;

    const result = await fetchAirQualityData(lat, lon, name, country, state);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('[AirQualityController] Error in getCurrentAirQuality:', error);
    return res.status(500).json({ success: false, error: error.message || 'Failed to fetch air quality data' });
  }
}

export async function getAirQualityForecast(req: Request, res: Response) {
  try {
    const lat = parseFloat(req.query.lat as string) || 28.6139;
    const lon = parseFloat(req.query.lon as string) || 77.2090;
    const name = (req.query.name as string) || 'New Delhi';

    const result = await fetchAirQualityData(lat, lon, name);
    return res.json({ 
      success: true, 
      data: {
        location: result.location,
        hourly: result.hourly,
        dailyInsight: result.dailyInsight,
      } 
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to fetch forecast' });
  }
}
