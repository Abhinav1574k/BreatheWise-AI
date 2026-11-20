import { Router } from 'express';
import { handleLogActivity, handleGetImpactSummary } from '../controllers/impactController.js';

export const impactRoutes = Router();

impactRoutes.get('/summary', handleGetImpactSummary);
impactRoutes.post('/activity', handleLogActivity);
