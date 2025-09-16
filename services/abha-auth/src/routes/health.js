const express = require('express');
const { checkRedisHealth } = require('../services/redis');
const { checkDatabaseHealth } = require('../services/database');

const router = express.Router();

/**
 * @route GET /health
 * @description Basic health check endpoint
 * @access Public
 */
router.get('/', (req, res) => {
  res.status(200).json({
    service: 'abha-auth',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

/**
 * @route GET /health/detailed
 * @description Detailed health check with dependency status
 * @access Public
 */
router.get('/detailed', async (req, res) => {
  const healthStatus = {
    service: 'abha-auth',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    dependencies: {}
  };

  try {
    // Check Redis connection
    const redisHealth = await checkRedisHealth();
    healthStatus.dependencies.redis = redisHealth;

    // Check PostgreSQL connection
    const dbHealth = await checkDatabaseHealth();
    healthStatus.dependencies.database = dbHealth;

    // Check ABHA API connectivity (mock for now)
    healthStatus.dependencies.abha_api = {
      status: 'healthy',
      responseTime: 150,
      lastCheck: new Date().toISOString()
    };

    // Determine overall status
    const dependencyStatuses = Object.values(healthStatus.dependencies)
      .map(dep => dep.status);
    
    if (dependencyStatuses.includes('unhealthy')) {
      healthStatus.status = 'unhealthy';
      res.status(503);
    } else if (dependencyStatuses.includes('degraded')) {
      healthStatus.status = 'degraded';
      res.status(200);
    }

    res.json(healthStatus);

  } catch (error) {
    healthStatus.status = 'unhealthy';
    healthStatus.error = error.message;
    res.status(503).json(healthStatus);
  }
});

module.exports = router;
