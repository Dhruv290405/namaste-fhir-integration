const jwt = require('jsonwebtoken');
const { getSession } = require('../services/redis');
const { logAuthEvent } = require('../utils/logger');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        error: 'Access denied. No token provided.',
        code: 'NO_TOKEN'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if session exists in Redis
    const sessionData = await getSession(decoded.sessionId);
    if (!sessionData) {
      return res.status(401).json({
        error: 'Invalid session. Please login again.',
        code: 'INVALID_SESSION'
      });
    }

    // Add user info to request
    req.user = {
      id: decoded.userId,
      abhaId: decoded.abhaId,
      sessionId: decoded.sessionId,
      ...sessionData
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token.',
        code: 'INVALID_TOKEN'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired. Please login again.',
        code: 'TOKEN_EXPIRED'
      });
    }

    res.status(500).json({
      error: 'Authentication error.',
      code: 'AUTH_ERROR'
    });
  }
};

module.exports = authMiddleware;
