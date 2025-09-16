// Mock implementations for development without external dependencies
const { logger } = require('../utils/logger');

// In-memory storage for development
let memoryStore = new Map();
let sessionStore = new Map();

// Mock Redis implementation
const mockRedis = {
  connectRedis: async () => {
    logger.info('✅ Mock Redis connected (in-memory)');
    return Promise.resolve();
  },

  checkRedisHealth: async () => {
    return {
      status: 'healthy',
      responseTime: 1,
      lastCheck: new Date().toISOString(),
      note: 'Mock Redis (in-memory)'
    };
  },

  setCache: async (key, value, ttl = 3600) => {
    const expiry = Date.now() + (ttl * 1000);
    memoryStore.set(key, { value: JSON.stringify(value), expiry });
    return Promise.resolve();
  },

  getCache: async (key) => {
    const item = memoryStore.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      memoryStore.delete(key);
      return null;
    }
    
    return JSON.parse(item.value);
  },

  deleteCache: async (key) => {
    memoryStore.delete(key);
    return Promise.resolve();
  },

  setSession: async (sessionId, sessionData, ttl = 86400) => {
    const key = `session:${sessionId}`;
    const expiry = Date.now() + (ttl * 1000);
    sessionStore.set(key, { value: sessionData, expiry });
    return Promise.resolve();
  },

  getSession: async (sessionId) => {
    const key = `session:${sessionId}`;
    const item = sessionStore.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      sessionStore.delete(key);
      return null;
    }
    
    return item.value;
  },

  deleteSession: async (sessionId) => {
    const key = `session:${sessionId}`;
    sessionStore.delete(key);
    return Promise.resolve();
  }
};

// Mock Database implementation
const mockDatabase = {
  connectDatabase: async () => {
    logger.info('✅ Mock Database connected (in-memory)');
    return Promise.resolve();
  },

  checkDatabaseHealth: async () => {
    return {
      status: 'healthy',
      responseTime: 2,
      connections: {
        total: 1,
        idle: 1,
        waiting: 0
      },
      lastCheck: new Date().toISOString(),
      note: 'Mock Database (in-memory)'
    };
  },

  query: async (text, params = []) => {
    logger.debug('Mock database query:', { query: text, params });
    return {
      rows: [],
      rowCount: 0
    };
  },

  withTransaction: async (callback) => {
    return await callback({
      query: mockDatabase.query
    });
  }
};

module.exports = {
  mockRedis,
  mockDatabase
};
