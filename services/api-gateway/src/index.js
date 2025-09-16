require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const winston = require('winston');
const expressWinston = require('express-winston');

// Import middleware
const authMiddleware = require('./middleware/auth');
const validateRequest = require('./middleware/validate');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Logging configuration
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: './logs/gateway.log' })
  ]
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: 'Too many requests from this IP, please try again later',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(expressWinston.logger({
  winstonInstance: logger,
  meta: true,
  msg: "HTTP {{req.method}} {{req.url}}",
  expressFormat: true,
  colorize: false,
  ignoreRoute: function (req, res) { 
    return req.url === '/health' || req.url === '/metrics'; 
  }
}));

// Service URLs
const services = {
  auth: process.env.ABHA_AUTH_SERVICE_URL || 'http://localhost:3001',
  namaste: process.env.NAMASTE_SERVICE_URL || 'http://localhost:3002',
  icd11: process.env.ICD11_SERVICE_URL || 'http://localhost:3003',
  fhir: process.env.FHIR_SERVICE_URL || 'http://localhost:3004',
  mapper: process.env.MAPPER_SERVICE_URL || 'http://localhost:3005',
  multilingual: process.env.MULTILINGUAL_SERVICE_URL || 'http://localhost:3006',
  logger: process.env.LOGGER_SERVICE_URL || 'http://localhost:3007'
};

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NAMASTE-FHIR Integration API',
      version: '1.0.0',
      description: 'API Gateway for NAMASTE-FHIR Integration Platform - FHIR R4-compliant terminology microservice integrating India\'s NAMASTE AYUSH codes with WHO ICD-11 TM2',
      contact: {
        name: 'Healthcare Integration Team',
        email: 'support@namaste-fhir.org'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://api.namaste-fhir.org',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.js', './src/middleware/*.js'],
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customSiteTitle: 'NAMASTE-FHIR API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
  },
}));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: require('../package.json').version,
      services: {}
    };

    // Check service health (simplified check)
    for (const [name, url] of Object.entries(services)) {
      try {
        const response = await fetch(`${url}/health`, { 
          timeout: 3000,
          signal: AbortSignal.timeout(3000)
        });
        healthStatus.services[name] = {
          status: response.ok ? 'healthy' : 'unhealthy',
          url: url
        };
      } catch (error) {
        healthStatus.services[name] = {
          status: 'unreachable',
          url: url,
          error: error.message
        };
      }
    }

    const allHealthy = Object.values(healthStatus.services)
      .every(service => service.status === 'healthy');
    
    res.status(allHealthy ? 200 : 503).json(healthStatus);
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Health check failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'NAMASTE-FHIR Integration API Gateway',
    version: '1.0.0',
    status: 'operational',
    timestamp: new Date().toISOString(),
    documentation: '/api/docs',
    endpoints: {
      health: '/health',
      docs: '/api/docs',
      auth: '/api/auth',
      codes: '/api/codes',
      fhir: '/api/fhir',
      patients: '/api/patients',
      mappings: '/api/mappings'
    },
    features: [
      'ABHA Authentication',
      'NAMASTE AYUSH Codes',
      'WHO ICD-11 TM2 Integration',
      'FHIR R4 Terminology',
      'Smart Code Mapping',
      'Multilingual Support',
      'Activity Logging'
    ]
  });
});

// Proxy configurations with authentication middleware
const createProxy = (target, pathRewrite = {}) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    timeout: 30000,
    proxyTimeout: 30000,
    onError: (err, req, res) => {
      logger.error(`Proxy error for ${req.url}:`, err);
      res.status(503).json({
        error: 'Service temporarily unavailable',
        code: 'SERVICE_UNAVAILABLE',
        service: target
      });
    },
    onProxyReq: (proxyReq, req, res) => {
      // Forward user information if authenticated
      if (req.user) {
        proxyReq.setHeader('x-user-id', req.user.id);
        proxyReq.setHeader('x-abha-id', req.user.abhaId);
        proxyReq.setHeader('x-session-id', req.user.sessionId);
      }
    }
  });
};

// Authentication routes (no auth required for login/register)
app.use('/api/auth', createProxy(services.auth, {
  '^/api/auth': '/api/auth'
}));

// Protected routes (require authentication)
app.use('/api/codes/namaste', authMiddleware, createProxy(services.namaste, {
  '^/api/codes/namaste': '/api/codes'
}));

app.use('/api/codes/icd11', authMiddleware, createProxy(services.icd11, {
  '^/api/codes/icd11': '/api/codes'
}));

app.use('/api/fhir', authMiddleware, createProxy(services.fhir, {
  '^/api/fhir': '/fhir'
}));

app.use('/api/mappings', authMiddleware, createProxy(services.mapper, {
  '^/api/mappings': '/api/mappings'
}));

app.use('/api/translate', authMiddleware, createProxy(services.multilingual, {
  '^/api/translate': '/api/translate'
}));

app.use('/api/activity', authMiddleware, createProxy(services.logger, {
  '^/api/activity': '/api/activity'
}));

// Combined endpoints
app.get('/api/codes/search', authMiddleware, async (req, res) => {
  try {
    const { query, type, limit = 10, language = 'en' } = req.query;
    
    if (!query) {
      return res.status(400).json({
        error: 'Query parameter is required',
        code: 'MISSING_QUERY'
      });
    }

    const results = {
      query,
      language,
      results: {
        namaste: [],
        icd11: [],
        mappings: []
      }
    };

    // Search NAMASTE codes if requested or no specific type
    if (!type || type === 'namaste') {
      try {
        const namasteResponse = await fetch(
          `${services.namaste}/api/codes/search?query=${encodeURIComponent(query)}&limit=${limit}&language=${language}`,
          {
            headers: {
              'Authorization': req.headers.authorization,
              'x-user-id': req.user.id,
              'x-abha-id': req.user.abhaId
            },
            timeout: 10000
          }
        );
        
        if (namasteResponse.ok) {
          const data = await namasteResponse.json();
          results.results.namaste = data.results || [];
        }
      } catch (error) {
        logger.warn('NAMASTE service unavailable:', error.message);
      }
    }

    // Search ICD-11 codes if requested or no specific type
    if (!type || type === 'icd11') {
      try {
        const icd11Response = await fetch(
          `${services.icd11}/api/codes/search?query=${encodeURIComponent(query)}&limit=${limit}&language=${language}`,
          {
            headers: {
              'Authorization': req.headers.authorization,
              'x-user-id': req.user.id,
              'x-abha-id': req.user.abhaId
            },
            timeout: 10000
          }
        );
        
        if (icd11Response.ok) {
          const data = await icd11Response.json();
          results.results.icd11 = data.results || [];
        }
      } catch (error) {
        logger.warn('ICD-11 service unavailable:', error.message);
      }
    }

    // Get mappings if available
    if (!type || type === 'mappings') {
      try {
        const mappingResponse = await fetch(
          `${services.mapper}/api/mappings/search?query=${encodeURIComponent(query)}&limit=${limit}`,
          {
            headers: {
              'Authorization': req.headers.authorization,
              'x-user-id': req.user.id,
              'x-abha-id': req.user.abhaId
            },
            timeout: 10000
          }
        );
        
        if (mappingResponse.ok) {
          const data = await mappingResponse.json();
          results.results.mappings = data.results || [];
        }
      } catch (error) {
        logger.warn('Mapper service unavailable:', error.message);
      }
    }

    results.totalResults = 
      results.results.namaste.length + 
      results.results.icd11.length + 
      results.results.mappings.length;

    res.json(results);

  } catch (error) {
    logger.error('Search endpoint error:', error);
    res.status(500).json({
      error: 'Search failed',
      code: 'SEARCH_FAILED'
    });
  }
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`
# HELP api_gateway_requests_total Total number of requests
# TYPE api_gateway_requests_total counter
api_gateway_requests_total ${req.app.get('request_count') || 0}

# HELP api_gateway_uptime_seconds Service uptime in seconds
# TYPE api_gateway_uptime_seconds gauge
api_gateway_uptime_seconds ${process.uptime()}

# HELP api_gateway_memory_usage_bytes Memory usage in bytes
# TYPE api_gateway_memory_usage_bytes gauge
api_gateway_memory_usage_bytes ${process.memoryUsage().heapUsed}
  `);
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    service: 'api-gateway',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/docs',
      'POST /api/auth/abha/initiate',
      'POST /api/auth/abha/verify',
      'GET /api/codes/search',
      'GET /api/fhir/*',
      'GET /metrics'
    ]
  });
});

// Start server
async function startServer() {
  try {
    const server = app.listen(PORT, () => {
      logger.info(`🚀 API Gateway running on port ${PORT}`);
      logger.info(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
      logger.info(`❤️  Health Check: http://localhost:${PORT}/health`);
      logger.info(`📊 Metrics: http://localhost:${PORT}/metrics`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`🛑 ${signal} received, shutting down gracefully`);
      server.close(async () => {
        try {
          logger.info('🔌 HTTP server closed');
          process.exit(0);
        } catch (error) {
          logger.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('❌ Failed to start API Gateway:', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer();

module.exports = app;
