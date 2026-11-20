import { Request, Response } from 'express';
import { fetchAirQualityData } from '../services/airQualityService.js';

export async function getCurrentAirQuality(req: Request, res: Response) {
  try {
    const rawLat = req.query.lat !== undefined ? parseFloat(req.query.lat as string) : 28.6139;
    const rawLon = req.query.lon !== undefined ? parseFloat(req.query.lon as string) : 77.2090;
    const name = (req.query.name as string) || 'New Delhi';
    const country = (req.query.country as string) || 'India';
    const state = req.query.state as string | undefined;

    if (isNaN(rawLat) || isNaN(rawLon) || rawLat < -90 || rawLat > 90 || rawLon < -180 || rawLon > 180) {
      return res.status(400).json({
        success: false,
        error: `Invalid coordinates: latitude must be between -90 and 90, longitude between -180 and 180.`,
      });
    }

    const result = await fetchAirQualityData(rawLat, rawLon, name, country, state);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    console.error('[AirQualityController] Error in getCurrentAirQuality:', error);
    return res.status(500).json({ success: false, error: error.message || 'Failed to fetch air quality data' });
  }
}

export async function getAirQualityForecast(req: Request, res: Response) {
  try {
    const rawLat = req.query.lat !== undefined ? parseFloat(req.query.lat as string) : 28.6139;
    const rawLon = req.query.lon !== undefined ? parseFloat(req.query.lon as string) : 77.2090;
    const name = (req.query.name as string) || 'New Delhi';

    if (isNaN(rawLat) || isNaN(rawLon) || rawLat < -90 || rawLat > 90 || rawLon < -180 || rawLon > 180) {
      return res.status(400).json({
        success: false,
        error: `Invalid coordinates: latitude must be between -90 and 90, longitude between -180 and 180.`,
      });
    }

    const result = await fetchAirQualityData(rawLat, rawLon, name);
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
