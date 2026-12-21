import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import authRoutes from './routes/authRoutes.js';
import tourRoutes from './routes/tourRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import globalErrorHandler from './middleware/errorMiddleware.js';

const app = express();

// 1. CORS & Rate Limiting
const allowedOrigins = [
  process.env.CLIENT_URL,
  'https://travel-office-client.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
]
  .filter(Boolean)
  .map((url) => url.replace(/\/$/, ''));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      const isVercelPreview = /^https:\/\/travel-office-client[a-z0-9-]*\.vercel\.app$/.test(cleanOrigin);
      if (allowedOrigins.includes(cleanOrigin) || isVercelPreview) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

const limiter = rateLimit({
  max: 1000, // Limit each IP to 1000 requests per windowMs
  windowMs: 15 * 60 * 1000, // 15 minutes
  message: 'Too many requests from this IP, please try again after 15 minutes!',
  skip: (req) => req.method === 'OPTIONS',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);

// 2. Security HTTP Headers & Request Logging
app.use(helmet());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 3. Body Parser (capture raw body for Stripe webhook signature verification)
app.use(
  express.json({
    limit: '10kb',
    verify: (req, _res, buf) => {
      if (req.originalUrl.endsWith('/webhook')) {
        req.rawBody = buf;
      }
    },
  })
);

// 4. API Endpoints with /api/v1 Versioning
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tours', tourRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/payments', paymentRoutes);

// 5. Handle Unhandled Routes (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Can't find ${req.originalUrl} on this server!`,
  });
});

// 6. Global Error Handling Middleware (Must be last)
app.use(globalErrorHandler);

export default app;