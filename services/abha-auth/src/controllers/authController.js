const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { setSession, getSession, deleteSession } = require('../services/redis');
const { logAuthEvent, logError } = require('../utils/logger');

// Mock ABHA API integration - replace with actual implementation
const mockABHAService = {
  initiateAuth: async (abhaId) => {
    // Simulate API call to ABHA system
    return {
      sessionId: uuidv4(),
      otpSent: true,
      expiresIn: 300 // 5 minutes
    };
  },
  
  verifyOTP: async (sessionId, otp) => {
    // Simulate OTP verification
    if (otp === '123456') {
      return {
        verified: true,
        abhaData: {
          abhaId: '12-3456-7890-1234',
          name: 'Test User',
          mobile: '+91-9876543210',
          email: 'test@example.com',
          gender: 'M',
          dob: '1990-01-01'
        }
      };
    }
    return { verified: false, error: 'Invalid OTP' };
  }
};

const authController = {
  // Initiate ABHA authentication
  initiateABHAAuth: async (req, res) => {
    try {
      const { abhaId, purpose = 'LOGIN' } = req.body;
      
      logAuthEvent('ABHA_AUTH_INITIATED', null, { abhaId, purpose, ip: req.ip });
      
      // Call ABHA API to initiate authentication
      const result = await mockABHAService.initiateAuth(abhaId);
      
      // Store session data temporarily
      await setSession(`abha_session:${result.sessionId}`, {
        abhaId,
        purpose,
        initiated: new Date().toISOString(),
        ip: req.ip
      }, result.expiresIn);
      
      res.json({
        success: true,
        sessionId: result.sessionId,
        message: 'OTP sent to registered mobile number',
        expiresIn: result.expiresIn
      });
      
    } catch (error) {
      logError(error, { action: 'initiateABHAAuth', abhaId: req.body.abhaId });
      res.status(500).json({
        error: 'Failed to initiate ABHA authentication',
        code: 'ABHA_AUTH_FAILED'
      });
    }
  },

  // Verify ABHA OTP and complete authentication
  verifyABHAOTP: async (req, res) => {
    try {
      const { sessionId, otp } = req.body;
      
      // Get session data
      const sessionData = await getSession(`abha_session:${sessionId}`);
      if (!sessionData) {
        return res.status(400).json({
          error: 'Invalid or expired session',
          code: 'INVALID_SESSION'
        });
      }
      
      // Verify OTP with ABHA API
      const verification = await mockABHAService.verifyOTP(sessionId, otp);
      
      if (!verification.verified) {
        logAuthEvent('ABHA_OTP_FAILED', null, { 
          sessionId, 
          abhaId: sessionData.abhaId,
          ip: req.ip 
        });
        
        return res.status(400).json({
          error: verification.error || 'OTP verification failed',
          code: 'OTP_VERIFICATION_FAILED'
        });
      }
      
      // Create user session
      const userId = uuidv4();
      const userSessionId = uuidv4();
      
      // Generate JWT tokens
      const accessToken = jwt.sign(
        {
          userId,
          abhaId: verification.abhaData.abhaId,
          sessionId: userSessionId
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
      );
      
      const refreshToken = jwt.sign(
        { userId, sessionId: userSessionId },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      
      // Store user session
      await setSession(userSessionId, {
        userId,
        abhaData: verification.abhaData,
        loginTime: new Date().toISOString(),
        ip: req.ip,
        refreshToken
      }, 86400); // 24 hours
      
      // Clean up ABHA session
      await deleteSession(`abha_session:${sessionId}`);
      
      logAuthEvent('ABHA_AUTH_SUCCESS', userId, { 
        abhaId: verification.abhaData.abhaId,
        ip: req.ip 
      });
      
      res.json({
        success: true,
        accessToken,
        refreshToken,
        expiresIn: 3600,
        user: {
          id: userId,
          abhaId: verification.abhaData.abhaId,
          name: verification.abhaData.name,
          email: verification.abhaData.email,
          mobile: verification.abhaData.mobile
        }
      });
      
    } catch (error) {
      logError(error, { action: 'verifyABHAOTP', sessionId: req.body.sessionId });
      res.status(500).json({
        error: 'Failed to verify OTP',
        code: 'OTP_VERIFICATION_ERROR'
      });
    }
  },

  // Refresh JWT token
  refreshToken: async (req, res) => {
    try {
      const { refreshToken } = req.body;
      
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
      const sessionData = await getSession(decoded.sessionId);
      
      if (!sessionData || sessionData.refreshToken !== refreshToken) {
        return res.status(401).json({
          error: 'Invalid refresh token',
          code: 'INVALID_REFRESH_TOKEN'
        });
      }
      
      // Generate new access token
      const newAccessToken = jwt.sign(
        {
          userId: decoded.userId,
          abhaId: sessionData.abhaData.abhaId,
          sessionId: decoded.sessionId
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
      );
      
      res.json({
        success: true,
        accessToken: newAccessToken,
        expiresIn: 3600
      });
      
    } catch (error) {
      res.status(401).json({
        error: 'Invalid refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }
  },

  // Logout and invalidate session
  logout: async (req, res) => {
    try {
      await deleteSession(req.user.sessionId);
      
      logAuthEvent('LOGOUT', req.user.id, { 
        abhaId: req.user.abhaId,
        ip: req.ip 
      });
      
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
      
    } catch (error) {
      logError(error, { action: 'logout', userId: req.user.id });
      res.status(500).json({
        error: 'Failed to logout',
        code: 'LOGOUT_FAILED'
      });
    }
  },

  // Get user profile
  getProfile: async (req, res) => {
    try {
      const sessionData = await getSession(req.user.sessionId);
      
      if (!sessionData) {
        return res.status(401).json({
          error: 'Session not found',
          code: 'SESSION_NOT_FOUND'
        });
      }
      
      res.json({
        success: true,
        user: {
          id: req.user.id,
          abhaId: req.user.abhaId,
          ...sessionData.abhaData,
          loginTime: sessionData.loginTime
        }
      });
      
    } catch (error) {
      logError(error, { action: 'getProfile', userId: req.user.id });
      res.status(500).json({
        error: 'Failed to get profile',
        code: 'PROFILE_FETCH_FAILED'
      });
    }
  },

  // Stub implementations for other endpoints
  updateProfile: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  },

  linkABHAAccount: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  },

  unlinkABHAAccount: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  },

  getActiveSessions: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  },

  revokeSession: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  },

  manageConsent: async (req, res) => {
    res.status(501).json({
      error: 'Not implemented yet',
      code: 'NOT_IMPLEMENTED'
    });
  }
};

module.exports = authController;
