const jwt = require("jsonwebtoken");
const { getPool, sql } = require("../config/database");
const config = require("../config/config");
const { unauthorized, forbidden } = require("../utils/responseHelper");
const logger = require("../utils/logger");

/**
 * Authenticate JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return unauthorized(res, "No token provided");
    }

    const token = authHeader.replace("Bearer ", "");

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return unauthorized(res, "Token expired");
      }
      return unauthorized(res, "Invalid token");
    }

    // Get user from database
    const pool = getPool();
    const result = await pool
      .request()
      .input("userId", sql.VarChar(36), decoded.id).query(`
        SELECT u.id, u.username, u.email, u.status, u.full_name,
               u.agency_name, u.managed_area,
               r.name as role, r.display_name as role_display
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE u.id = @userId
      `);

    if (result.recordset.length === 0) {
      return unauthorized(res, "User not found");
    }

    const user = result.recordset[0];

    // Check status
    if (user.status === "locked") {
      // Return 401 to force frontend logout
      return unauthorized(res, "Account is locked");
    }

    if (user.status === "pending") {
      return unauthorized(res, "Account is pending approval");
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    logger.error("Authentication error:", error);
    return unauthorized(res, "Authentication failed");
  }
};

/**
 * Authorize by roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res, "Authentication required");
    }

    // Admin can access everything
    if (req.user.role === "admin") {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return forbidden(
        res,
        "You do not have permission to access this resource"
      );
    }

    next();
  };
};

/**
 * Optional authentication (doesn't fail if no token)
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    const token = authHeader.replace("Bearer ", "");

    try {
      const decoded = jwt.verify(token, config.jwt.secret);

      const pool = getPool();
      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), decoded.id).query(`
          SELECT u.id, u.username, u.email, u.status, u.full_name,
                 r.name as role, r.display_name as role_display
          FROM users u
          INNER JOIN roles r ON u.role_id = r.id
          WHERE u.id = @userId AND u.status = 'active'
        `);

      if (result.recordset.length > 0) {
        req.user = result.recordset[0];
      }
    } catch (error) {
      // Token invalid or expired, continue without user
    }

    next();
  } catch (error) {
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
};
