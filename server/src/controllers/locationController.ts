import { Request, Response } from 'express';
import { searchLocations, reverseGeocode, getDefaultPresets } from '../services/locationService.js';

export async function handleSearchLocations(req: Request, res: Response) {
  try {
    const query = (req.query.q as string) || '';
    const results = await searchLocations(query);
    return res.json({ success: true, data: results });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleReverseGeocode(req: Request, res: Response) {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);

    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return res.status(400).json({ success: false, error: 'Valid latitude (-90 to 90) and longitude (-180 to 180) are required' });
    }

    const result = await reverseGeocode(lat, lon);
    return res.json({ success: true, data: result });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export function handleGetPresets(_req: Request, res: Response) {
  return res.json({ success: true, data: getDefaultPresets() });
}
