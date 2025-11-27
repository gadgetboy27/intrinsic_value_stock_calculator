import express, { Request, Response, Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config, isDevelopment } from './config/environment';
import { errorHandler } from './utils/errorHandler';
import { ApiResponse, HealthCheckResponse } from './models/api.model';
import stockRoutes from './routes/stock.routes';
import valuationRoutes from './routes/valuation.routes';

const app: Application = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: config.api.rateLimitWindowMs,
  max: config.api.rateLimitMaxRequests,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  const response: ApiResponse<HealthCheckResponse> = {
    success: true,
    data: {
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date(),
      version: '2.0.0',
    },
  };
  res.json(response);
});

// API routes
app.use('/api/stocks', stockRoutes);
app.use('/api/valuation', valuationRoutes);

// Serve frontend for all other routes
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║  Stock Intrinsic Value Calculator API                     ║
╚═══════════════════════════════════════════════════════════╝

  🚀 Server running on port ${PORT}
  📊 Environment: ${config.nodeEnv}
  🌐 API: http://localhost:${PORT}/api
  💻 Frontend: http://localhost:${PORT}

  Endpoints:
  - GET  /health                              Health check
  - GET  /api/stocks/quote/:symbol            Get stock quote
  - GET  /api/stocks/financials/:symbol       Get financials
  - GET  /api/stocks/comprehensive/:symbol    Get all data
  - GET  /api/stocks/search?q=query           Search stocks
  - GET  /api/valuation/dcf/:symbol           DCF calculation
  - POST /api/valuation/dcf                   Custom DCF
  - GET  /api/valuation/pe/:symbol            P/E analysis
  - GET  /api/valuation/summary/:symbol       Full summary
  - GET  /api/valuation/saved                 Saved calculations
  - POST /api/valuation/save                  Save calculation

  Press Ctrl+C to stop
  `);
});

export default app;
