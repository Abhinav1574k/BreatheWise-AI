import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import { connectDB, isDbConnected } from './db/index.js';

import { airQualityRoutes } from './routes/airQualityRoutes.js';
import { locationRoutes } from './routes/locationRoutes.js';
import { aiRoutes } from './routes/aiRoutes.js';
import { plannerRoutes } from './routes/plannerRoutes.js';
import { impactRoutes } from './routes/impactRoutes.js';
import { communityRoutes } from './routes/communityRoutes.js';
import { userRoutes } from './routes/userRoutes.js';

const app = express();

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id'],
}));

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

app.use('/api/', apiLimiter);

// Parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Logging
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (config.nodeEnv !== 'test') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  return res.json({
    status: 'healthy',
    platform: 'BreatheWise AI Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: isDbConnected() ? 'connected' : 'in-memory-fallback',
    geminiConfigured: !!config.geminiApiKey,
  });
});

// Route Mounts
app.use('/api/air-quality', airQualityRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/impact', impactRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/user', userRoutes);

// 404 Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API endpoint not found' });
});

// Central Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Unhandled Error]', err);
  res.status(500).json({
    success: false,
    error: config.nodeEnv === 'production' ? 'An internal server error occurred' : err.message || 'Server Error',
  });
});

// Startup
async function startServer() {
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║                   BREATHEWISE AI BACKEND                       ║
║        Urban Air Quality Intelligence Platform                 ║
╠════════════════════════════════════════════════════════════════╣
║  • Port:             ${config.port}                                    ║
║  • Environment:      ${config.nodeEnv}                             ║
║  • MongoDB Status:   ${isDbConnected() ? 'ONLINE' : 'FALLBACK (In-Memory)'}             ║
║  • Gemini AI Engine: ${config.geminiApiKey ? 'ACTIVE (GenAI SDK)' : 'DETERMINISTIC FALLBACK'}   ║
║  • Health Check:     http://localhost:${config.port}/api/health         ║
╚════════════════════════════════════════════════════════════════╝
    `);
  });

  const handleShutdown = () => {
    console.log('\n[Server] Gracefully shutting down BreatheWise backend...');
    server.close(() => {
      console.log('[Server] HTTP connections closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', handleShutdown);
  process.on('SIGTERM', handleShutdown);
}

startServer();
