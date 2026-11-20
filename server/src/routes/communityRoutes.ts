import { Router } from 'express';
import { 
  handleGetCommunityInsights, 
  handleGetReports, 
  handleCreateReport, 
  handleUpvoteReport 
} from '../controllers/communityController.js';

export const communityRoutes = Router();

communityRoutes.get('/insights', handleGetCommunityInsights);
communityRoutes.get('/reports', handleGetReports);
communityRoutes.post('/reports', handleCreateReport);
communityRoutes.post('/reports/:id/upvote', handleUpvoteReport);
