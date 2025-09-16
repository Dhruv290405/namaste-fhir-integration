const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * @route POST /api/auth/abha/initiate
 * @description Initiate ABHA authentication flow
 * @access Public
 */
router.post('/abha/initiate',
  [
    body('abhaId')
      .notEmpty()
      .withMessage('ABHA ID is required')
      .isLength({ min: 14, max: 17 })
      .withMessage('Invalid ABHA ID format'),
    body('purpose')
      .optional()
      .isIn(['REGISTRATION', 'VERIFICATION', 'LOGIN'])
      .withMessage('Invalid purpose'),
  ],
  validate,
  authController.initiateABHAAuth
);

/**
 * @route POST /api/auth/abha/verify
 * @description Verify ABHA OTP and complete authentication
 * @access Public
 */
router.post('/abha/verify',
  [
    body('sessionId')
      .notEmpty()
      .withMessage('Session ID is required')
      .isUUID()
      .withMessage('Invalid session ID format'),
    body('otp')
      .notEmpty()
      .withMessage('OTP is required')
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('OTP must be 6 digits'),
  ],
  validate,
  authController.verifyABHAOTP
);

/**
 * @route POST /api/auth/refresh
 * @description Refresh JWT access token using refresh token
 * @access Public
 */
router.post('/refresh',
  [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required')
  ],
  validate,
  authController.refreshToken
);

/**
 * @route POST /api/auth/logout
 * @description Logout and invalidate tokens
 * @access Private
 */
router.post('/logout',
  authMiddleware,
  authController.logout
);

/**
 * @route GET /api/auth/profile
 * @description Get authenticated user profile
 * @access Private
 */
router.get('/profile',
  authMiddleware,
  authController.getProfile
);

/**
 * @route PUT /api/auth/profile
 * @description Update user profile
 * @access Private
 */
router.put('/profile',
  authMiddleware,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('mobile')
      .optional()
      .isMobilePhone('en-IN')
      .withMessage('Invalid mobile number'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Invalid email address'),
  ],
  validate,
  authController.updateProfile
);

/**
 * @route POST /api/auth/abha/link
 * @description Link additional ABHA account to existing user
 * @access Private
 */
router.post('/abha/link',
  authMiddleware,
  [
    body('abhaId')
      .notEmpty()
      .withMessage('ABHA ID is required')
      .isLength({ min: 14, max: 17 })
      .withMessage('Invalid ABHA ID format'),
  ],
  validate,
  authController.linkABHAAccount
);

/**
 * @route DELETE /api/auth/abha/unlink
 * @description Unlink ABHA account from user
 * @access Private
 */
router.delete('/abha/unlink',
  authMiddleware,
  [
    body('abhaId')
      .notEmpty()
      .withMessage('ABHA ID is required'),
  ],
  validate,
  authController.unlinkABHAAccount
);

/**
 * @route GET /api/auth/sessions
 * @description Get active user sessions
 * @access Private
 */
router.get('/sessions',
  authMiddleware,
  authController.getActiveSessions
);

/**
 * @route DELETE /api/auth/sessions/:sessionId
 * @description Revoke specific session
 * @access Private
 */
router.delete('/sessions/:sessionId',
  authMiddleware,
  authController.revokeSession
);

/**
 * @route POST /api/auth/abha/consent
 * @description Manage ABHA data sharing consent
 * @access Private
 */
router.post('/abha/consent',
  authMiddleware,
  [
    body('consentType')
      .isIn(['HEALTH_RECORDS', 'IDENTITY_VERIFICATION', 'EMERGENCY_ACCESS'])
      .withMessage('Invalid consent type'),
    body('granted')
      .isBoolean()
      .withMessage('Consent granted must be true or false'),
    body('expiryDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid expiry date format'),
  ],
  validate,
  authController.manageConsent
);

module.exports = router;
