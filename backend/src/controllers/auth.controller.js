const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getPool, sql } = require("../config/database");
const config = require("../config/config");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");
const {
  success,
  created,
  badRequest,
  unauthorized,
  forbidden,
  conflict,
} = require("../utils/responseHelper");

/**
 * Generate Access Token (short-lived)
 */
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      type: "access",
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

/**
 * Generate Refresh Token (long-lived)
 */
const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      type: "refresh",
    },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );
};

/**
 * Register new user
 */
const register = async (req, res, next) => {
  try {
    const {
      username,
      email,
      password,
      role,
      fullName,
      phone,
      agencyName,
      managedArea,
    } = req.body;

    // Validation
    if (!username || !email || !password) {
      return badRequest(res, "Username, email, and password are required");
    }

    if (password.length < 8) {
      return badRequest(res, "Password must be at least 8 characters");
    }

    const pool = getPool();

    // Check if user exists
    const existingUser = await pool
      .request()
      .input("username", sql.VarChar(50), username)
      .input("email", sql.VarChar(255), email)
      .query(
        "SELECT id FROM users WHERE username = @username OR email = @email"
      );

    if (existingUser.recordset.length > 0) {
      return conflict(res, "Username or email already exists");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      password,
      config.security.bcryptRounds
    );

    // Get role ID
    const roleResult = await pool
      .request()
      .input("roleName", sql.VarChar(50), role || "user")
      .query("SELECT id FROM roles WHERE name = @roleName");

    if (roleResult.recordset.length === 0) {
      return badRequest(res, "Invalid role");
    }

    const roleId = roleResult.recordset[0].id;

    // Determine status (agency needs approval)
    const status = role === "agency" ? "pending" : "active";

    // Generate UUID
    const userId = uuidv4();

    // Insert user
    const result = await pool
      .request()
      .input("id", sql.VarChar(36), userId)
      .input("roleId", sql.VarChar(36), roleId)
      .input("username", sql.VarChar(50), username)
      .input("email", sql.VarChar(255), email)
      .input("passwordHash", sql.VarChar(255), passwordHash)
      .input("fullName", sql.NVarChar(255), fullName)
      .input("phone", sql.VarChar(20), phone)
      .input("agencyName", sql.NVarChar(255), agencyName)
      .input("managedArea", sql.VarChar(100), managedArea)
      .input("status", sql.VarChar(20), status).query(`
        INSERT INTO users (
          id, role_id, username, email, password_hash, full_name, phone,
          agency_name, managed_area, status, email_verified
        )
        VALUES (
          @id, @roleId, @username, @email, @passwordHash, @fullName, @phone,
          @agencyName, @managedArea, @status, 0
        )
      `);

    // Fetch created user
    const userResult = await pool.request().input("id", sql.VarChar(36), userId).query("SELECT * FROM users WHERE id = @id");
    const user = userResult.recordset[0];

    logger.info(`New user registered: ${username} (${role || "user"})`);

    const message =
      role === "agency"
        ? "Registration successful! Please wait for admin approval."
        : "Registration successful! Please check your email to verify your account.";

    return created(
      res,
      {
        id: user.id,
        username: user.username,
        email: user.email,
        status: user.status,
      },
      message
    );
  } catch (error) {
    logger.error("Register error:", error);
    next(error);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return badRequest(res, "Username and password are required");
    }

    const pool = getPool();

    // Get user
    const result = await pool
      .request()
      .input("username", sql.VarChar(255), username).query(`
        SELECT u.id, u.username, u.email, u.password_hash, u.status,
               u.full_name, u.failed_login_attempts, u.locked_until,
               u.agency_name, u.managed_area,
               r.name as role, r.display_name as role_display
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE u.username = @username OR u.email = @username
      `);

    if (result.recordset.length === 0) {
      return unauthorized(res, "Invalid username or password");
    }

    const user = result.recordset[0];

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const minutesLeft = Math.ceil(
        (new Date(user.locked_until) - new Date()) / 60000
      );
      return forbidden(
        res,
        `Account is temporarily locked. Try again in ${minutesLeft} minutes.`
      );
    }

    // Check status
    if (user.status === "locked") {
      return forbidden(res, "Account is locked. Please contact administrator.");
    }

    if (user.status === "pending") {
      return forbidden(
        res,
        "Account is pending approval. Please wait for admin to approve your account."
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed attempts
      await pool
        .request()
        .input("userId", sql.VarChar(36), user.id)
        .input("maxAttempts", sql.Int, config.security.maxLoginAttempts)
        .input("lockoutDuration", sql.Int, config.security.lockoutDuration)
        .query(`
          UPDATE users
          SET failed_login_attempts = failed_login_attempts + 1,
              locked_until = CASE
                WHEN failed_login_attempts + 1 >= @maxAttempts
                THEN DATEADD(minute, @lockoutDuration, GETDATE())
                ELSE NULL
              END
          WHERE id = @userId
        `);

      return unauthorized(res, "Invalid username or password");
    }

    // Reset failed attempts and update last login
    await pool.request().input("userId", sql.VarChar(36), user.id).query(`
        UPDATE users
        SET failed_login_attempts = 0,
            locked_until = NULL,
            last_login = GETDATE()
        WHERE id = @userId
      `);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    logger.info(`User logged in: ${username}`);

    return success(
      res,
      {
        accessToken,
        refreshToken,
        expiresIn: config.jwt.expiresIn,
        tokenType: "Bearer",
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          roleDisplay: user.role_display,
          agencyName: user.agency_name,
          managedArea: user.managed_area,
        },
      },
      "Login successful"
    );
  } catch (error) {
    logger.error("Login error:", error);
    next(error);
  }
};

/**
 * Refresh access token
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return badRequest(res, "Refresh token is required");
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.refreshSecret);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return unauthorized(res, "Refresh token has expired. Please login again.");
      }
      return unauthorized(res, "Invalid refresh token");
    }

    // Check token type
    if (decoded.type !== "refresh") {
      return unauthorized(res, "Invalid token type");
    }

    const pool = getPool();

    // Get user
    const result = await pool
      .request()
      .input("userId", sql.VarChar(36), decoded.id).query(`
        SELECT u.id, u.username, u.email, u.status,
               r.name as role
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE u.id = @userId
      `);

    if (result.recordset.length === 0) {
      return unauthorized(res, "User not found");
    }

    const user = result.recordset[0];

    // Check user status
    if (user.status !== "active") {
      return forbidden(res, "Account is not active");
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user);

    // Optionally generate new refresh token (token rotation)
    const newRefreshToken = generateRefreshToken(user);

    return success(res, {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresIn: config.jwt.expiresIn,
      tokenType: "Bearer",
    }, "Token refreshed successfully");
  } catch (error) {
    logger.error("Refresh token error:", error);
    next(error);
  }
};

/**
 * Get current user
 */
const me = async (req, res, next) => {
  try {
    const pool = getPool();
    
    // Fetch fresh user data from database
    const result = await pool
      .request()
      .input("userId", sql.VarChar(36), req.user.id).query(`
        SELECT u.id, u.username, u.email, u.full_name, u.phone, u.avatar_url,
               u.agency_name, u.managed_area, u.status, u.created_at, u.updated_at,
               r.name as role, r.display_name as role_display
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE u.id = @userId
      `);

    if (result.recordset.length === 0) {
      return unauthorized(res, "User not found");
    }

    const user = result.recordset[0];

    return success(res, { 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        avatarUrl: user.avatar_url,
        agencyName: user.agency_name,
        managedArea: user.managed_area,
        role: user.role,
        roleDisplay: user.role_display,
        status: user.status,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      }
    });
  } catch (error) {
    logger.error("Auth.me error:", error);
    next(error);
  }
};

/**
 * Logout
 */
const logout = async (req, res, next) => {
  try {
    // In a real app, you might blacklist the token or invalidate refresh token
    logger.info(`User logged out: ${req.user.username}`);
    return success(res, null, "Logout successful");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  me,
  logout,
};
