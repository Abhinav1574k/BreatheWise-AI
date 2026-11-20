import { Router } from 'express';
import { 
  handleGetUserProfile, 
  handleUpdateUserProfile, 
  handleGetUserPreferences, 
  handleUpdateUserPreferences 
} from '../controllers/userController.js';

export const userRoutes = Router();

userRoutes.get('/profile', handleGetUserProfile);
userRoutes.patch('/profile', handleUpdateUserProfile);
userRoutes.get('/preferences', handleGetUserPreferences);
userRoutes.post('/preferences', handleUpdateUserPreferences);
