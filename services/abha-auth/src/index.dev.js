require('dotenv').config({ path: '.env.dev' });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const winston = require('winston');
const expressWinston = require('express-winston');

const authRoutes = require('./routes/auth');
const healthRoutes = require('./routes/health');
const { mockRedis, mockDatabase } = require('./services/mock');
const errorHandler = require('./middleware/errorHandler');
const { requestLogger } = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3001;

console.log('🚀 Starting ABHA Authentication Service in DEVELOPMENT MODE');
console.log('📝 Using mock services (no Redis/PostgreSQL required)');

// Override the real services with mock implementations
const mockRedisExports = {
  connectRedis: mockRedis.connectRedis,
  checkRedisHealth: mockRedis.checkRedisHealth,
  setSession: mockRedis.setSession,
  getSession: mockRedis.getSession,
  deleteSession: mockRedis.deleteSession
};

const mockDatabaseExports = {
  connectDatabase: mockDatabase.connectDatabase,
  checkDatabaseHealth: mockDatabase.checkDatabaseHealth
};

// Replace the service imports globally
require.cache[require.resolve('./services/redis')] = {
  exports: mockRedisExports
};
require.cache[require.resolve('./services/database')] = {
  exports: mockDatabaseExports
};

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Rate limiting (more lenient for development)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased for development
  message: {
    error: 'Too many requests from this IP, please try again later',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (simplified for development)
app.use(expressWinston.logger({
  winstonInstance: requestLogger,
  meta: false,
  msg: "{{req.method}} {{req.url}} - {{res.statusCode}} - {{res.responseTime}}ms",
  expressFormat: true,
  colorize: true
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/health', healthRoutes);

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    service: 'ABHA Authentication Service',
    version: '1.0.0',
    mode: 'DEVELOPMENT',
    description: 'Ayushman Bharat Health Account OAuth2 authentication microservice',
    note: 'Running with mock services (no external dependencies)',
    testCredentials: {
      abhaId: '12-3456-7890-1234',
      otp: '123456'
    },
    endpoints: {
      authentication: {
        'POST /api/auth/abha/initiate': 'Initiate ABHA authentication flow',
        'POST /api/auth/abha/verify': 'Verify ABHA OTP (use OTP: 123456)',
        'POST /api/auth/refresh': 'Refresh JWT token',
        'POST /api/auth/logout': 'Logout and invalidate tokens',
        'GET /api/auth/profile': 'Get authenticated user profile'
      },
      health: {
        'GET /health': 'Service health check',
        'GET /health/detailed': 'Detailed health status'
      }
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'NAMASTE-FHIR ABHA Authentication Service',
    version: '1.0.0',
    mode: 'DEVELOPMENT',
    status: 'operational',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      docs: '/api/docs',
      auth: '/api/auth'
    },
    quickStart: {
      step1: 'POST /api/auth/abha/initiate with {"abhaId": "12-3456-7890-1234"}',
      step2: 'POST /api/auth/abha/verify with sessionId and {"otp": "123456"}'
    }
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    service: 'abha-auth',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/docs',
      'POST /api/auth/abha/initiate',
      'POST /api/auth/abha/verify'
    ]
  });
});

// Initialize mock services and start server
async function startServer() {
  try {
    // Connect to mock services
    await mockRedis.connectRedis();
    await mockDatabase.connectDatabase();

    // Start HTTP server
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('🎉 ===============================================');
      console.log('🚀 ABHA Authentication Service is RUNNING!');
      console.log('===============================================');
      console.log(`🌐 Server: http://localhost:${PORT}`);
      console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
      console.log(`❤️  Health: http://localhost:${PORT}/health`);
      console.log('');
      console.log('🧪 TEST CREDENTIALS:');
      console.log('   ABHA ID: 12-3456-7890-1234');
      console.log('   OTP: 123456');
      console.log('');
      console.log('🔥 Quick Test:');
      console.log('   1. POST /api/auth/abha/initiate');
      console.log('   2. POST /api/auth/abha/verify');
      console.log('===============================================');
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('🛑 SIGTERM received, shutting down gracefully');
      server.close(() => process.exit(0));
    });

    process.on('SIGINT', () => {
      console.log('🛑 SIGINT received, shutting down gracefully');
      server.close(() => process.exit(0));
    });

  } catch (error) {
    console.error('❌ Failed to start ABHA Authentication Service:', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer();

module.exports = app;
