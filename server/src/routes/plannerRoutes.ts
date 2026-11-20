import { Router } from 'express';
import { handleGeneratePlan } from '../controllers/plannerController.js';

export const plannerRoutes = Router();

plannerRoutes.post('/generate', handleGeneratePlan);
