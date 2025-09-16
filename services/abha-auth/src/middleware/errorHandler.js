const winston = require('winston');

const errorHandler = (err, req, res, next) => {
  // Log error
  winston.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Set default error response
  let error = {
    message: err.message || 'Internal Server Error',
    status: err.statusCode || 500,
    service: 'abha-auth',
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] || req.id
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error.status = 400;
    error.details = err.details;
  }

  if (err.name === 'JsonWebTokenError') {
    error.status = 401;
    error.message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    error.status = 401;
    error.message = 'Token expired';
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    error.status = 413;
    error.message = 'File too large';
  }

  // Don't show stack trace in production
  if (process.env.NODE_ENV === 'production') {
    delete error.stack;
  } else {
    error.stack = err.stack;
  }

  res.status(error.status).json({
    error: error.message,
    code: err.code || 'INTERNAL_ERROR',
    service: error.service,
    timestamp: error.timestamp,
    requestId: error.requestId,
    ...(error.details && { details: error.details }),
    ...(error.stack && { stack: error.stack })
  });
};

module.exports = errorHandler;
