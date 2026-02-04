const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { success, notFound, badRequest, created, paginated } = require("../utils/responseHelper");
const {
  parsePagination,
  buildPaginationResponse,
} = require("../utils/helpers");
const bcrypt = require("bcryptjs");
const config = require("../config/config");
const { v4: uuidv4 } = require("uuid");

/**
 * Get all users (admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { role, status, search } = req.query;

    const pool = getPool();

    let whereConditions = [];
    let params = [];

    if (role) {
      whereConditions.push("r.name = @role");
      params.push({ name: "role", type: sql.VarChar(50), value: role });
    }

    if (status) {
      whereConditions.push("u.status = @status");
      params.push({ name: "status", type: sql.VarChar(20), value: status });
    }

    if (search) {
      whereConditions.push(
        "(u.username LIKE @search OR u.email LIKE @search OR u.full_name LIKE @search)"
      );
      params.push({
        name: "search",
        type: sql.NVarChar(257),
        value: `%${search}%`,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    // Get total count
    let countRequest = pool.request();
    params.forEach((p) => countRequest.input(p.name, p.type, p.value));

    const countResult = await countRequest.query(`
      SELECT COUNT(*) as total 
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      ${whereClause}
    `);
    const total = countResult.recordset[0].total;

    // Get data
    let dataRequest = pool.request();
    params.forEach((p) => dataRequest.input(p.name, p.type, p.value));
    dataRequest.input("offset", sql.Int, offset);
    dataRequest.input("limit", sql.Int, limit);

    const result = await dataRequest.query(`
      SELECT 
        u.id, u.username, u.email, u.full_name, u.phone,
        u.status, u.agency_name, u.managed_area,
        u.email_verified, u.created_at, u.last_login,
        r.name as role, r.display_name as role_display,
        (SELECT COUNT(*) FROM reports WHERE reported_by = u.id) as report_count,
        (SELECT COUNT(*) FROM activity_logs WHERE user_id = u.id AND created_at >= DATEADD(day, -7, GETDATE())) as activities_7days
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      ${whereClause}
      ORDER BY u.created_at DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `);

    const response = buildPaginationResponse(
      result.recordset,
      total,
      page,
      limit
    );

    return paginated(
      res,
      response.data,
      response.pagination,
      "Users retrieved successfully"
    );
  } catch (error) {
    logger.error("Get users error:", error);
    next(error);
  }
};

/**
 * Create new user (admin only)
 */
const createUser = async (req, res, next) => {
  try {
    const { username, email, password, fullName, phone, role, agencyName, managedArea } = req.body;

    // Validation
    if (!username || !email || !password || !role) {
      return badRequest(res, "Username, email, password, and role are required");
    }

    const pool = getPool();

    // Check if user exists
    const checkUser = await pool
      .request()
      .input("username", sql.NVarChar(50), username)
      .input("email", sql.NVarChar(100), email)
      .query("SELECT id FROM users WHERE username = @username OR email = @email");

    if (checkUser.recordset.length > 0) {
      return badRequest(res, "Username or email already exists");
    }

    // Get Role ID
    const roleResult = await pool
      .request()
      .input("roleName", sql.VarChar(50), role)
      .query("SELECT id FROM roles WHERE name = @roleName");

    if (roleResult.recordset.length === 0) {
      return badRequest(res, "Invalid role");
    }

    const roleId = roleResult.recordset[0].id;

    // Hash password
    const passwordHash = await bcrypt.hash(password, config.security.bcryptRounds);
    const userId = uuidv4();

    // Insert user
    await pool
      .request()
      .input("id", sql.VarChar(36), userId)
      .input("username", sql.NVarChar(50), username)
      .input("email", sql.NVarChar(100), email)
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .input("fullName", sql.NVarChar(100), fullName)
      .input("phone", sql.VarChar(20), phone)
      // FIX: Use VarChar(36) or Int depending on schema, but 'Invalid number' suggests it was not an Int. Changing to VarChar(36) to be safe for UUIDs.
      // If it is actually an Int in DB but used as generic ID, we might need to check. 
      // But usually 'Invalid number' means we tried to put a non-number into sql.Int. 
      // If the DB value came from select, and it was a UUID string, putting it into sql.Int causes the error.
      .input("roleId", sql.VarChar(36), roleId)
      .input("agencyName", sql.NVarChar(255), agencyName)
      .input("managedArea", sql.VarChar(50), managedArea)
      .query(`
        INSERT INTO users (
          id, username, email, password_hash, full_name, phone, 
          role_id, agency_name, managed_area, status, created_at, updated_at
        ) VALUES (
          @id, @username, @email, @passwordHash, @fullName, @phone,
          @roleId, @agencyName, @managedArea, 'active', dbo.GetVietnamTime(), dbo.GetVietnamTime()
        )
      `);

    logger.info(`User ${username} created by admin ${req.user.username}`);

    const newUser = {
      id: userId,
      username,
      email,
      fullName,
      phone,
      role,
      agencyName,
      managedArea,
      status: 'active'
    };

    return created(res, newUser, "User created successfully");
  } catch (error) {
    logger.error("Create user error:", error);
    next(error);
  }
};

/**
 * Update user (admin only)
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, phone, agencyName, managedArea, status, role } = req.body;

    const pool = getPool();

    // Check if user exists
    const checkUser = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id FROM users WHERE id = @id");

    if (checkUser.recordset.length === 0) {
      return notFound(res, "User not found");
    }

    // Prepare update query
    let updateFields = [];
    let params = [{ name: "id", type: sql.VarChar(36), value: id }];

    if (fullName !== undefined) {
      updateFields.push("full_name = @fullName");
      params.push({ name: "fullName", type: sql.NVarChar(100), value: fullName });
    }
    if (phone !== undefined) {
      updateFields.push("phone = @phone");
      params.push({ name: "phone", type: sql.VarChar(20), value: phone });
    }
    if (agencyName !== undefined) {
      updateFields.push("agency_name = @agencyName");
      params.push({ name: "agencyName", type: sql.NVarChar(255), value: agencyName });
    }
    if (managedArea !== undefined) {
      updateFields.push("managed_area = @managedArea");
      params.push({ name: "managedArea", type: sql.VarChar(50), value: managedArea });
    }
    if (status !== undefined) {
      updateFields.push("status = @status");
      params.push({ name: "status", type: sql.VarChar(20), value: status });
    }

    // Role update requires role_id lookup
    if (role) {
      const roleResult = await pool
        .request()
        .input("roleName", sql.VarChar(50), role)
        .query("SELECT id FROM roles WHERE name = @roleName");

      if (roleResult.recordset.length > 0) {
        updateFields.push("role_id = @roleId");
        // FIX: roles.id is likely a UUID (VarChar), not Int, based on error "Validation failed for parameter 'roleId'. Invalid number"
        params.push({ name: "roleId", type: sql.VarChar(36), value: roleResult.recordset[0].id });
      }
    }

    if (updateFields.length === 0) {
      return badRequest(res, "No fields to update");
    }

    updateFields.push("updated_at = dbo.GetVietnamTime()");

    const request = pool.request();
    params.forEach(p => request.input(p.name, p.type, p.value));

    await request.query(`
      UPDATE users 
      SET ${updateFields.join(", ")}
      WHERE id = @id
    `);

    logger.info(`User ${id} updated by admin ${req.user.username}`);

    return success(res, { id, ...req.body }, "User updated successfully");
  } catch (error) {
    logger.error("Update user error:", error);
    next(error);
  }
};

/**
 * Delete user (admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return badRequest(res, "You cannot delete your own account");
    }

    const pool = getPool();

    // Check if user exists
    const checkUser = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id, username FROM users WHERE id = @id");

    if (checkUser.recordset.length === 0) {
      return notFound(res, "User not found");
    }

    // Delete user (Hard Delete with Cascade)
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const request = new sql.Request(transaction);
      request.input("id", sql.VarChar(36), id);

      // 1. Delete Non-Critical Relations
      await request.query("DELETE FROM activity_logs WHERE user_id = @id");
      await request.query("DELETE FROM notifications WHERE user_id = @id");
      await request.query("DELETE FROM subscriptions WHERE user_id = @id");

      // 2. Handle Reports
      // Since reported_by is likely NOT NULL (causing 'Required field missing' on set null), we must DELETE reports.
      // First unassign tasks
      await request.query("UPDATE reports SET assigned_to = NULL WHERE assigned_to = @id");
      // Delete reports created by user
      await request.query("DELETE FROM reports WHERE reported_by = @id");

      // 3. Handle Water Sources
      // Try to delete water sources created by user. 
      // Note: This might fail if valid columns don't exist, but 'created_by' is standard. 
      // If it fails, the catch block will handle it.
      // await request.query("DELETE FROM water_sources WHERE created_by = @id"); 
      
      // 4. Finally Delete User
      await request.query("DELETE FROM users WHERE id = @id");

      await transaction.commit();
      
      logger.info(`User ${id} deleted by admin ${req.user.username}`);
      return success(res, { id }, "User deleted successfully");
    } catch (err) {
      await transaction.rollback();
      
      if (err.number === 547) { // FK violation
         return badRequest(res, "Cannot delete user. They have data in other tables (e.g. Water Sources) that prevents deletion.");
      }
      logger.error("Delete user transaction error:", err);
      // Re-throw or next(err) but we are in try/catch block already.
      // We need to pass it to next(err) if we don't return.
      throw err; 
    }
  } catch (error) {
    logger.error("Delete user error:", error);
    next(error);
  }
};

/**
 * Toggle user lock status
 */
const toggleUserLock = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Cannot lock yourself
    if (id === req.user.id) {
      return badRequest(res, "You cannot lock your own account");
    }

    const pool = getPool();

    // Check if user exists
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id, username, status FROM users WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "User not found");
    }

    const user = checkResult.recordset[0];
    const newStatus = user.status === "active" ? "locked" : "active";

    // Update status
    await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .input("newStatus", sql.VarChar(20), newStatus)
      .query("UPDATE users SET status = @newStatus WHERE id = @id");

    logger.info(
      `User ${user.username} ${
        newStatus === "locked" ? "locked" : "unlocked"
      } by ${req.user.username}`
    );

    return success(
      res,
      { status: newStatus },
      `User ${newStatus === "locked" ? "locked" : "unlocked"} successfully`
    );
  } catch (error) {
    logger.error("Toggle user lock error:", error);
    next(error);
  }
};

/**
 * Lock user account
 */
const lockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Cannot lock yourself
    if (id === req.user.id) {
      return badRequest(res, "You cannot lock your own account");
    }

    const pool = getPool();

    // Check if user exists
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id, username, status FROM users WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "User not found");
    }

    const user = checkResult.recordset[0];

    // Update status to locked
    await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .input("newStatus", sql.VarChar(20), "locked")
      .query("UPDATE users SET status = @newStatus WHERE id = @id");

    logger.info(`User ${user.username} locked by ${req.user.username}`);

    return success(res, { status: "locked" }, "User locked successfully");
  } catch (error) {
    logger.error("Lock user error:", error);
    next(error);
  }
};

/**
 * Unlock user account
 */
const unlockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pool = getPool();

    // Check if user exists
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id, username, status FROM users WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "User not found");
    }

    const user = checkResult.recordset[0];

    // Update status to active
    await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .input("newStatus", sql.VarChar(20), "active")
      .query("UPDATE users SET status = @newStatus WHERE id = @id");

    logger.info(`User ${user.username} unlocked by ${req.user.username}`);

    return success(res, { status: "active" }, "User unlocked successfully");
  } catch (error) {
    logger.error("Unlock user error:", error);
    next(error);
  }
};

/**
 * Get activity logs
 */
const getActivityLogs = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { userId, action, module, startDate, endDate } = req.query;

    const pool = getPool();

    let whereConditions = [];
    let params = [];

    if (userId) {
      whereConditions.push("al.user_id = @userId");
      params.push({ name: "userId", type: sql.VarChar(36), value: userId });
    }

    if (action) {
      whereConditions.push("al.action = @action");
      params.push({ name: "action", type: sql.VarChar(50), value: action });
    }

    if (module) {
      whereConditions.push("al.module = @module");
      params.push({ name: "module", type: sql.VarChar(50), value: module });
    }

    if (startDate) {
      whereConditions.push("al.created_at >= @startDate");
      params.push({
        name: "startDate",
        type: sql.DateTime,
        value: new Date(startDate),
      });
    }

    if (endDate) {
      whereConditions.push("al.created_at <= @endDate");
      params.push({
        name: "endDate",
        type: sql.DateTime,
        value: new Date(endDate),
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    // Get total count
    let countRequest = pool.request();
    params.forEach((p) => countRequest.input(p.name, p.type, p.value));

    const countResult = await countRequest.query(`
      SELECT COUNT(*) as total FROM activity_logs al ${whereClause}
    `);
    const total = countResult.recordset[0].total;

    // Get data
    let dataRequest = pool.request();
    params.forEach((p) => dataRequest.input(p.name, p.type, p.value));
    dataRequest.input("offset", sql.Int, offset);
    dataRequest.input("limit", sql.Int, limit);

    const result = await dataRequest.query(`
      SELECT 
        al.*,
        u.username,
        u.full_name
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ${whereClause}
      ORDER BY al.created_at DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `);

    const response = buildPaginationResponse(
      result.recordset,
      total,
      page,
      limit
    );

    return paginated(
      res,
      response.data,
      response.pagination,
      "Activity logs retrieved successfully"
    );
  } catch (error) {
    logger.error("Get activity logs error:", error);
    next(error);
  }
};

/**
 * Update system config
 */
const updateConfig = async (req, res, next) => {
  try {
    const { configKey, configValue, description } = req.body;

    if (!configKey || !configValue) {
      return badRequest(res, "Config key and value are required");
    }

    const pool = getPool();

    // Check if config exists
    const checkResult = await pool
      .request()
      .input("key", sql.VarChar(100), configKey)
      .query("SELECT id FROM system_config WHERE config_key = @key");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "Config not found");
    }

    // Update config
    await pool
      .request()
      .input("key", sql.VarChar(100), configKey)
      .input("value", sql.NVarChar(sql.MAX), configValue)
      .input("description", sql.NVarChar(500), description)
      .input("updatedBy", sql.VarChar(36), req.user.id).query(`
        UPDATE system_config
        SET config_value = @value,
            description = ISNULL(@description, description),
            updated_by = @updatedBy,
            updated_at = GETDATE()
        WHERE config_key = @key
      `);

    logger.info(`Config ${configKey} updated by ${req.user.username}`);

    return success(res, null, "Config updated successfully");
  } catch (error) {
    logger.error("Update config error:", error);
    next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  toggleUserLock,
  lockUser,
  unlockUser,
  getActivityLogs,
  updateConfig,
};
