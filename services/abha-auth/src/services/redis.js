const redis = require('redis');
const { logger } = require('../utils/logger');

let redisClient;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        connectTimeout: 10000,
        lazyConnect: true,
      },
      retry_unfulfilled_commands: true,
      retry_delay: function (attempt) {
        return Math.min(attempt * 100, 3000);
      }
    });

    redisClient.on('error', (err) => {
      logger.error('Redis connection error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redisClient.on('disconnect', () => {
      logger.warn('Redis disconnected');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Failed to connect to Redis:', error);
    throw error;
  }
};

const getRedisClient = () => {
  if (!redisClient || !redisClient.isReady) {
    throw new Error('Redis client is not connected');
  }
  return redisClient;
};

const checkRedisHealth = async () => {
  try {
    if (!redisClient) {
      return { status: 'unhealthy', error: 'Redis client not initialized' };
    }
    
    const start = Date.now();
    await redisClient.ping();
    const responseTime = Date.now() - start;
    
    return {
      status: 'healthy',
      responseTime,
      lastCheck: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      lastCheck: new Date().toISOString()
    };
  }
};

// Cache helper functions
const setCache = async (key, value, ttl = 3600) => {
  try {
    const client = getRedisClient();
    await client.setEx(key, ttl, JSON.stringify(value));
  } catch (error) {
    logger.error('Cache set error:', error);
    throw error;
  }
};

const getCache = async (key) => {
  try {
    const client = getRedisClient();
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.error('Cache get error:', error);
    return null;
  }
};

const deleteCache = async (key) => {
  try {
    const client = getRedisClient();
    await client.del(key);
  } catch (error) {
    logger.error('Cache delete error:', error);
    throw error;
  }
};

const setSession = async (sessionId, sessionData, ttl = 86400) => {
  try {
    const key = `session:${sessionId}`;
    await setCache(key, sessionData, ttl);
  } catch (error) {
    logger.error('Session set error:', error);
    throw error;
  }
};

const getSession = async (sessionId) => {
  try {
    const key = `session:${sessionId}`;
    return await getCache(key);
  } catch (error) {
    logger.error('Session get error:', error);
    return null;
  }
};

const deleteSession = async (sessionId) => {
  try {
    const key = `session:${sessionId}`;
    await deleteCache(key);
  } catch (error) {
    logger.error('Session delete error:', error);
    throw error;
  }
};

module.exports = {
  connectRedis,
  getRedisClient,
  checkRedisHealth,
  setCache,
  getCache,
  deleteCache,
  setSession,
  getSession,
  deleteSession
};
