const { Pool } = require('pg');
const { logger } = require('../utils/logger');

let pool;

const connectDatabase = async () => {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/namaste_db',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });

    // Test the connection
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();

    logger.info('Database connected successfully');
    return pool;
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    throw error;
  }
};

const getDbPool = () => {
  if (!pool) {
    throw new Error('Database pool is not initialized');
  }
  return pool;
};

const checkDatabaseHealth = async () => {
  try {
    if (!pool) {
      return { status: 'unhealthy', error: 'Database pool not initialized' };
    }
    
    const start = Date.now();
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    const responseTime = Date.now() - start;
    
    return {
      status: 'healthy',
      responseTime,
      connections: {
        total: pool.totalCount,
        idle: pool.idleCount,
        waiting: pool.waitingCount
      },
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

// Database query helper function
const query = async (text, params = []) => {
  const client = await pool.connect();
  try {
    const start = Date.now();
    const result = await client.query(text, params);
    const duration = Date.now() - start;
    
    logger.debug('Database query executed', {
      query: text,
      duration,
      rows: result.rowCount
    });
    
    return result;
  } catch (error) {
    logger.error('Database query error:', {
      error: error.message,
      query: text,
      params
    });
    throw error;
  } finally {
    client.release();
  }
};

// Transaction helper function
const withTransaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  connectDatabase,
  getDbPool,
  checkDatabaseHealth,
  query,
  withTransaction
};
