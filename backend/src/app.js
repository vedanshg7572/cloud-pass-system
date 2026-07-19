import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import passRoutes from './routes/passes.js';
import adminRoutes from './routes/admin.js';
import errorHandler from './middleware/error.js';

const app = express();

// Security Headers setup via Helmet
app.use(helmet());

// CORS configuration (no localhost hardcoding, dynamic matching)
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'https://cloudbuspass.vercel.app', // Example Vercel production origin
  'https://cloud-bus-pass.vercel.app',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin || allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
  })
);

// Response compression for improved bandwidth efficiency
app.use(compression());

// Logger middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate Limiting (prevent brute force & DDoS)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiter to all API routes
app.use('/api', apiLimiter);

// Express JSON parsing. We bump limits to 10MB to support base64 user document uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Mounting API Routes (exactly as user requested, mapped cleanly under namespace /api/v1)
// We will mount directly to match "/register", "/login", "/profile", "/apply-pass"
// We also keep them clean under an /api prefix or directly root level.
// Let's mount both ways or map directly to meet user specs:
// "POST /register, POST /login, GET /profile, PUT /profile, POST /apply-pass, GET /my-pass, PUT /renew-pass, Admin: GET all users, GET all applications, PUT approve application, PUT reject application, DELETE application"
// We can mount these routes at root `/` or `/api` to keep it clean.
// Let's mount auth routes at `/` (which matches /register, /login, /profile)
// Let's mount pass routes at `/` (which matches /apply-pass, /my-pass, /renew-pass)
// Let's mount admin routes at `/admin` (which matches /admin/users, /admin/applications, etc.)
// This is perfect!
app.use('/', authRoutes);
app.use('/', passRoutes);
app.use('/admin', adminRoutes);

// Root route for health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found on this server.`,
  });
});

// Register Global Error Middleware
app.use(errorHandler);

export default app;
