import { Router } from 'express';
import { 
  handleSearchLocations, 
  handleReverseGeocode, 
  handleGetPresets 
} from '../controllers/locationController.js';

export const locationRoutes = Router();

locationRoutes.get('/search', handleSearchLocations);
locationRoutes.get('/reverse', handleReverseGeocode);
locationRoutes.get('/presets', handleGetPresets);
