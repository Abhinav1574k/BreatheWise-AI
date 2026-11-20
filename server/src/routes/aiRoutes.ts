import { Router } from 'express';
import { handleAIRecommendations, handleAIChat } from '../controllers/aiController.js';

export const aiRoutes = Router();

aiRoutes.post('/recommendations', handleAIRecommendations);
aiRoutes.post('/chat', handleAIChat);
