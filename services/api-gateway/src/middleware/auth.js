const jwt = require('jsonwebtoken');
const axios = require('axios');

/**
 * Authentication middleware for API Gateway
 * Validates JWT tokens and adds user information to request
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Access token required',
        code: 'MISSING_TOKEN'
      });
    }

    const token = authHeader.substring(7);

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Validate token with auth service
      const authServiceUrl = process.env.ABHA_AUTH_SERVICE_URL || 'http://localhost:3001';
      const response = await axios.get(`${authServiceUrl}/api/auth/validate`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        timeout: 5000
      });

      if (response.status === 200 && response.data.valid) {
        // Add user information to request
        req.user = {
          id: decoded.userId,
          abhaId: decoded.abhaId,
          sessionId: decoded.sessionId,
          token: token
        };
        
        next();
      } else {
        return res.status(401).json({
          error: 'Invalid token',
          code: 'INVALID_TOKEN'
        });
      }

    } catch (tokenError) {
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({
          error: 'Token expired',
          code: 'TOKEN_EXPIRED'
        });
      } else if (tokenError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          error: 'Invalid token format',
          code: 'INVALID_TOKEN_FORMAT'
        });
      } else {
        throw tokenError;
      }
    }

  } catch (error) {
    console.error('Authentication middleware error:', error);
    
    // If auth service is unavailable, allow requests with valid JWT structure
    if (error.code === 'ECONNREFUSED' || error.code === 'TIMEOUT') {
      try {
        const authHeader = req.headers.authorization;
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        req.user = {
          id: decoded.userId,
          abhaId: decoded.abhaId,
          sessionId: decoded.sessionId,
          token: token,
          fallback: true
        };
        
        console.warn('Auth service unavailable, using fallback token validation');
        next();
        
      } catch (fallbackError) {
        return res.status(401).json({
          error: 'Authentication failed',
          code: 'AUTH_SERVICE_UNAVAILABLE'
        });
      }
    } else {
      return res.status(500).json({
        error: 'Authentication service error',
        code: 'AUTH_ERROR'
      });
    }
  }
};

/**
 * Optional authentication middleware
 * Adds user information if token is present but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    // Use regular auth middleware but continue on failure
    authMiddleware(req, res, (error) => {
      if (error) {
        // Clear any partial user data and continue
        delete req.user;
      }
      next();
    });
  } else {
    next();
  }
};

/**
 * Admin role verification middleware
 * Requires authentication and admin role
 */
const requireAdmin = async (req, res, next) => {
  // First ensure user is authenticated
  authMiddleware(req, res, async (authError) => {
    if (authError) {
      return;
    }

    try {
      // Check admin role with auth service
      const authServiceUrl = process.env.ABHA_AUTH_SERVICE_URL || 'http://localhost:3001';
      const response = await axios.get(`${authServiceUrl}/api/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${req.user.token}`
        },
        timeout: 5000
      });

      if (response.data.user && response.data.user.role === 'admin') {
        next();
      } else {
        res.status(403).json({
          error: 'Admin access required',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
      }

    } catch (error) {
      console.error('Admin check error:', error);
      res.status(500).json({
        error: 'Authorization check failed',
        code: 'AUTH_CHECK_ERROR'
      });
    }
  });
};

/**
 * Rate limiting by user
 */
const userRateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const userRequests = new Map();

  return (req, res, next) => {
    const userId = req.user ? req.user.id : req.ip;
    const now = Date.now();
    
    // Clean old entries
    for (const [id, data] of userRequests.entries()) {
      if (now - data.resetTime > windowMs) {
        userRequests.delete(id);
      }
    }

    // Check current user
    if (!userRequests.has(userId)) {
      userRequests.set(userId, {
        count: 1,
        resetTime: now
      });
      next();
    } else {
      const userData = userRequests.get(userId);
      if (now - userData.resetTime > windowMs) {
        userData.count = 1;
        userData.resetTime = now;
        next();
      } else if (userData.count < maxRequests) {
        userData.count++;
        next();
      } else {
        res.status(429).json({
          error: 'Rate limit exceeded',
          code: 'USER_RATE_LIMIT_EXCEEDED',
          resetTime: new Date(userData.resetTime + windowMs).toISOString()
        });
      }
    }
  };
};

module.exports = {
  authMiddleware,
  optionalAuth,
  requireAdmin,
  userRateLimit
};
