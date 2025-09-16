const winston = require('winston');

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: './logs/gateway-errors.log' })
  ]
});

/**
 * Error handling middleware for API Gateway
 * Handles all errors and returns appropriate responses
 */
const errorHandler = (err, req, res, next) => {
  // If response already sent, delegate to default Express error handler
  if (res.headersSent) {
    return next(err);
  }

  // Log error details
  const errorContext = {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user ? req.user.id : null,
    timestamp: new Date().toISOString()
  };

  logger.error('API Gateway Error:', errorContext);

  // Default error response
  let status = 500;
  let response = {
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    timestamp: new Date().toISOString(),
    requestId: req.id || 'unknown'
  };

  // Handle specific error types
  switch (err.name) {
    case 'ValidationError':
      status = 400;
      response = {
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: err.details || err.message,
        timestamp: new Date().toISOString()
      };
      break;

    case 'JsonWebTokenError':
      status = 401;
      response = {
        error: 'Invalid token',
        code: 'INVALID_TOKEN',
        timestamp: new Date().toISOString()
      };
      break;

    case 'TokenExpiredError':
      status = 401;
      response = {
        error: 'Token expired',
        code: 'TOKEN_EXPIRED',
        timestamp: new Date().toISOString()
      };
      break;

    case 'UnauthorizedError':
      status = 401;
      response = {
        error: 'Unauthorized',
        code: 'UNAUTHORIZED',
        timestamp: new Date().toISOString()
      };
      break;

    case 'ForbiddenError':
      status = 403;
      response = {
        error: 'Forbidden',
        code: 'FORBIDDEN',
        timestamp: new Date().toISOString()
      };
      break;

    case 'NotFoundError':
      status = 404;
      response = {
        error: 'Resource not found',
        code: 'NOT_FOUND',
        timestamp: new Date().toISOString()
      };
      break;

    case 'ConflictError':
      status = 409;
      response = {
        error: 'Conflict',
        code: 'CONFLICT',
        details: err.message,
        timestamp: new Date().toISOString()
      };
      break;

    case 'RateLimitError':
      status = 429;
      response = {
        error: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: err.retryAfter || 900,
        timestamp: new Date().toISOString()
      };
      break;

    case 'ServiceUnavailableError':
      status = 503;
      response = {
        error: 'Service temporarily unavailable',
        code: 'SERVICE_UNAVAILABLE',
        service: err.service || 'unknown',
        timestamp: new Date().toISOString()
      };
      break;

    case 'TimeoutError':
      status = 504;
      response = {
        error: 'Request timeout',
        code: 'TIMEOUT',
        timeout: err.timeout || 30000,
        timestamp: new Date().toISOString()
      };
      break;

    case 'SyntaxError':
      if (err.type === 'entity.parse.failed') {
        status = 400;
        response = {
          error: 'Invalid JSON in request body',
          code: 'INVALID_JSON',
          timestamp: new Date().toISOString()
        };
      }
      break;

    default:
      // Handle HTTP errors
      if (err.status || err.statusCode) {
        status = err.status || err.statusCode;
        response.error = err.message || response.error;
        response.code = err.code || response.code;
      }

      // Handle Axios errors (from service calls)
      if (err.isAxiosError) {
        if (err.code === 'ECONNREFUSED') {
          status = 503;
          response = {
            error: 'Service unavailable',
            code: 'SERVICE_UNAVAILABLE',
            service: err.config?.baseURL || 'unknown',
            timestamp: new Date().toISOString()
          };
        } else if (err.code === 'ENOTFOUND') {
          status = 503;
          response = {
            error: 'Service not found',
            code: 'SERVICE_NOT_FOUND',
            service: err.config?.baseURL || 'unknown',
            timestamp: new Date().toISOString()
          };
        } else if (err.response) {
          status = err.response.status;
          response = {
            error: err.response.data?.error || err.message,
            code: err.response.data?.code || 'UPSTREAM_ERROR',
            service: err.config?.baseURL || 'unknown',
            timestamp: new Date().toISOString()
          };
        }
      }

      break;
  }

  // Add correlation ID if available
  if (req.correlationId) {
    response.correlationId = req.correlationId;
  }

  // Include additional debug info in development
  if (process.env.NODE_ENV === 'development') {
    response.debug = {
      stack: err.stack,
      originalError: err.message
    };
  }

  res.status(status).json(response);
};

/**
 * 404 error handler
 */
const notFoundHandler = (req, res) => {
  const response = {
    error: 'Endpoint not found',
    code: 'ENDPOINT_NOT_FOUND',
    method: req.method,
    path: req.path,
    timestamp: new Date().toISOString(),
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/docs',
      'POST /api/auth/abha/initiate',
      'POST /api/auth/abha/verify',
      'GET /api/codes/search',
      'GET /api/fhir/*'
    ]
  };

  logger.warn('404 Not Found:', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(404).json(response);
};

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Request correlation ID middleware
 */
const correlationId = (req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || 
                      req.headers['x-request-id'] || 
                      require('crypto').randomUUID();
  
  res.setHeader('x-correlation-id', req.correlationId);
  next();
};

/**
 * Request timeout middleware
 */
const requestTimeout = (timeout = 30000) => {
  return (req, res, next) => {
    req.setTimeout(timeout, () => {
      const err = new Error('Request timeout');
      err.name = 'TimeoutError';
      err.timeout = timeout;
      next(err);
    });
    next();
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  correlationId,
  requestTimeout
};
