const logger = require("../utils/logger");
const { AppError } = require("../utils/AppError");

/**
 * Global Error Handler Middleware
 */
const errorMiddleware = (err, req, res, next) => {
  // Log error
  logger.error("Error occurred:", {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    user: req.user?.id || 'anonymous'
  });
  
  // Default error values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || null;
  
  // Handle specific error types
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
  }
  
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }
  
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "File too large";
  }
  
  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    statusCode = 400;
    message = "Unexpected file field";
  }
  
  // SQL Server errors
  if (err.number) {
    switch (err.number) {
      case 2627: // Unique constraint violation
        statusCode = 409;
        // Include SQL error message to identify WHICH constraint failed
        message = `Resource already exists: ${err.message}`; 
        break;
      case 547: // Foreign key violation
        statusCode = 400;
        message = "Invalid reference - related record not found";
        break;
      case 515: // Cannot insert NULL
        statusCode = 400;
        message = "Required field missing";
        break;
      default:
        statusCode = 500;
        // Include SQL error message for better debugging on frontend
        message = `Database error: ${err.message || 'Unknown error'} (Code: ${err.number})`;
    }
  }
  
  // Construct response
  const response = {
    success: false,
    error: err.name || "Error",
    message,
  };
  
  // Include errors array if available
  if (errors) {
    response.errors = errors;
  }
  
  // Include stack trace in development
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
    response.details = {
      ...err,
      sql: err.sql // Include SQL query if available
    };
  }
  
  // Send response
  res.status(statusCode).json(response);
};

/**
 * 404 Not Found Handler
 */
const notFoundMiddleware = (req, res) => {
  res.status(404).json({
    success: false,
    error: "Not Found",
    message: "The requested resource was not found",
    path: req.path,
    method: req.method,
  });
};

module.exports = {
  errorMiddleware,
  notFoundMiddleware
};