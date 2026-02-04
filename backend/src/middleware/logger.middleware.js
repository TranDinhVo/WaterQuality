const logger = require("../utils/logger");

/**
 * Request logging middleware
 * Logs incoming requests and response times
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log request
  logger.info("Incoming request", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });

  // Override res.json to capture response
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    const duration = Date.now() - startTime;

    logger.info("Response sent", {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });

    return originalJson(data);
  };

  next();
};

/**
 * Error logging middleware
 * Logs errors that occur during request processing
 */
const errorLogger = (err, req, res, next) => {
  logger.error("Request error", {
    method: req.method,
    url: req.originalUrl,
    error: err.message,
    stack: err.stack,
  });

  next(err);
};

module.exports = {
  requestLogger,
  errorLogger,
};
