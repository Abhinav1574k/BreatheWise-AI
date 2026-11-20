import { Router } from 'express';
import { getCurrentAirQuality, getAirQualityForecast } from '../controllers/airQualityController.js';

export const airQualityRoutes = Router();

airQualityRoutes.get('/current', getCurrentAirQuality);
airQualityRoutes.get('/forecast', getAirQualityForecast);
airQualityRoutes.get('/history', getCurrentAirQuality); // Returns current + historical snapshot
