import mongoose from 'mongoose';
import { config } from '../config/index.js';

let isConnected = false;

export async function connectDB(): Promise<boolean> {
  if (isConnected) return true;

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`[Database] Successfully connected to MongoDB at ${config.mongoUri}`);
    return true;
  } catch (error) {
    console.warn(`[Database] MongoDB connection error (${config.mongoUri}). BreatheWise will operate with in-memory persistence fallback for offline or unconfigured databases.`, error);
    return false;
  }
}

export function isDbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}
