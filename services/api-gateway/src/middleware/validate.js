const Joi = require('joi');

/**
 * Request validation middleware using Joi
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: details
      });
    }
    
    next();
  };
};

// Common validation schemas
const schemas = {
  // ABHA authentication
  abhaInitiate: Joi.object({
    abhaId: Joi.string().pattern(/^\d{2}-\d{4}-\d{4}-\d{4}$/).required(),
    purpose: Joi.string().valid('LOGIN', 'CONSENT', 'KYC').default('LOGIN')
  }),

  abhaVerify: Joi.object({
    sessionId: Joi.string().uuid().required(),
    otp: Joi.string().length(6).pattern(/^\d{6}$/).required()
  }),

  // Code search
  codeSearch: Joi.object({
    query: Joi.string().min(2).max(100).required(),
    type: Joi.string().valid('namaste', 'icd11', 'mappings').optional(),
    limit: Joi.number().integer().min(1).max(100).default(20),
    language: Joi.string().valid('en', 'hi', 'ta', 'ar', 'sa').default('en')
  }),

  // Patient data
  patientCreate: Joi.object({
    abhaId: Joi.string().pattern(/^\d{2}-\d{4}-\d{4}-\d{4}$/).required(),
    abhaNumber: Joi.string().pattern(/^\d{2}-\d{3}-\d{3}-\d{3}-\d{3}$/).optional(),
    name: Joi.string().min(2).max(200).required(),
    email: Joi.string().email().optional(),
    mobile: Joi.string().pattern(/^\+91-\d{10}$/).optional(),
    gender: Joi.string().valid('M', 'F', 'O').optional(),
    dateOfBirth: Joi.date().max('now').optional()
  }),

  // Diagnosis
  diagnosisCreate: Joi.object({
    namasteCodeId: Joi.string().uuid().optional(),
    icd11CodeId: Joi.string().uuid().optional(),
    primaryDiagnosis: Joi.boolean().default(false),
    diagnosisDate: Joi.date().max('now').required(),
    diagnosisText: Joi.string().min(10).max(1000).optional(),
    confidenceLevel: Joi.string().valid('confirmed', 'suspected', 'provisional').default('confirmed'),
    practitioner: Joi.string().max(200).optional(),
    practitionerId: Joi.string().max(100).optional()
  }).or('namasteCodeId', 'icd11CodeId'), // At least one code ID is required

  // Mapping
  mappingCreate: Joi.object({
    namasteCodeId: Joi.string().uuid().required(),
    icd11CodeId: Joi.string().uuid().required(),
    mappingType: Joi.string().valid('equivalent', 'wider', 'narrower', 'related', 'inexact').default('equivalent'),
    confidenceScore: Joi.number().min(0).max(1).optional(),
    comments: Joi.string().max(1000).optional()
  })
};

module.exports = {
  validateRequest,
  schemas
};
