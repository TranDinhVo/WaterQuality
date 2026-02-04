const sql = require("mssql");
const config = require("./config");
const logger = require("../utils/logger");

let pool = null;
let isConnecting = false;

const dbConfig = {
  server: config.database.server,
  port: config.database.port,
  database: config.database.database,
  user: config.database.user,
  password: config.database.password,
  options: config.database.options,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

/**
 * Get database connection pool (SYNC - returns cached pool)
 * NOTE: connectDB() must be called at startup first
 */
const getPool = () => {
  if (!pool || !pool.connected) {
    throw new Error("Database not connected. Make sure connectDB() is called at startup.");
  }
  return pool;
};

/**
 * Connect to database (for server startup)
 */
const connectDB = async () => {
  if (pool && pool.connected) {
    return pool;
  }

  if (isConnecting) {
    // Wait for existing connection attempt
    while (isConnecting) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return pool;
  }

  try {
    isConnecting = true;
    
    pool = new sql.ConnectionPool(dbConfig);
    
    pool.on("error", (err) => {
      logger.error("Database pool error:", err);
      pool = null;
    });
    
    await pool.connect();
    console.log("✓ Connected to SQL Server database");
    logger.info("✓ Database connected successfully");
    
    return pool;
  } catch (err) {
    logger.error("✗ Database connection failed:", err);
    pool = null;
    throw err;
  } finally {
    isConnecting = false;
  }
};

/**
 * Close database connection
 */
const closeDB = async () => {
  if (pool) {
    try {
      await pool.close();
      pool = null;
      logger.info("✓ Database connection closed");
    } catch (err) {
      logger.error("Error closing database:", err);
    }
  }
};

/**
 * Execute query with retry logic
 */
const executeQuery = async (query, inputs = {}) => {
  const currentPool = getPool();
  
  try {
    const request = currentPool.request();
    
    // Add inputs
    Object.keys(inputs).forEach((key) => {
      request.input(key, inputs[key]);
    });
    
    return await request.query(query);
  } catch (error) {
    logger.error("Query execution error:", error);
    throw error;
  }
};

module.exports = {
  getPool,      
  connectDB,
  closeDB,
  executeQuery,
  sql,
};