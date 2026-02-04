const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class UserModel {
  /**
   * Find user by ID
   */
  static async findById(id) {
    try {
      const pool = getPool();

      const result = await pool.request().input("id", sql.VarChar(36), id)
        .query(`
          SELECT u.*, r.name as role, r.display_name as role_display, r.color as role_color
          FROM users u
          INNER JOIN roles r ON u.role_id = r.id
          WHERE u.id = @id
        `);

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("UserModel.findById error:", error);
      throw error;
    }
  }

  /**
   * Find user by username
   */
  static async findByUsername(username) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("username", sql.VarChar(50), username).query(`
          SELECT u.*, r.name as role, r.display_name as role_display
          FROM users u
          INNER JOIN roles r ON u.role_id = r.id
          WHERE u.username = @username
        `);

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("UserModel.findByUsername error:", error);
      throw error;
    }
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("email", sql.VarChar(255), email).query(`
          SELECT u.*, r.name as role
          FROM users u
          INNER JOIN roles r ON u.role_id = r.id
          WHERE u.email = @email
        `);

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("UserModel.findByEmail error:", error);
      throw error;
    }
  }

  /**
   * Get all users with filters
   */
  static async getAll(filters = {}) {
    try {
      const pool = getPool();

      let query = `
        SELECT u.*, r.name as role, r.display_name as role_display, r.color as role_color
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE 1=1
      `;

      const request = pool.request();

      if (filters.role) {
        query += " AND r.name = @role";
        request.input("role", sql.VarChar(50), filters.role);
      }

      if (filters.status) {
        query += " AND u.status = @status";
        request.input("status", sql.VarChar(20), filters.status);
      }

      if (filters.search) {
        query +=
          " AND (u.username LIKE @search OR u.email LIKE @search OR u.full_name LIKE @search)";
        request.input("search", sql.NVarChar(255), `%${filters.search}%`);
      }

      query += " ORDER BY u.created_at DESC";

      const result = await request.query(query);
      return result.recordset;
    } catch (error) {
      logger.error("UserModel.getAll error:", error);
      throw error;
    }
  }

  /**
   * Update user
   */
  static async update(id, data) {
    try {
      const pool = getPool();

      const fields = [];
      const request = pool.request().input("id", sql.VarChar(36), id);

      if (data.fullName !== undefined) {
        fields.push("full_name = @fullName");
        request.input("fullName", sql.NVarChar(255), data.fullName);
      }

      if (data.phone !== undefined) {
        fields.push("phone = @phone");
        request.input("phone", sql.VarChar(20), data.phone);
      }

      if (data.avatarUrl !== undefined) {
        fields.push("avatar_url = @avatarUrl");
        request.input("avatarUrl", sql.NVarChar(sql.MAX), data.avatarUrl);
      }

      if (data.managedArea !== undefined) {
        fields.push("managed_area = @managedArea");
        request.input("managedArea", sql.VarChar(100), data.managedArea);
      }

      if (data.agencyName !== undefined) {
        fields.push("agency_name = @agencyName");
        request.input("agencyName", sql.NVarChar(255), data.agencyName);
      }

      if (data.passwordHash !== undefined) {
        fields.push("password_hash = @passwordHash");
        request.input("passwordHash", sql.VarChar(255), data.passwordHash);
      }

      if (fields.length === 0) return null;

      fields.push("updated_at = dbo.GetVietnamTime()");

      await request.query(`
        UPDATE users 
        SET ${fields.join(", ")}
        WHERE id = @id
      `);

      return await this.findById(id);
    } catch (error) {
      logger.error("UserModel.update error:", error);
      throw error;
    }
  }

  /**
   * Update user status
   */
  static async updateStatus(id, status) {
    try {
      const pool = getPool();

      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("status", sql.VarChar(20), status).query(`
          UPDATE users 
          SET status = @status, updated_at = dbo.GetVietnamTime()
          WHERE id = @id
        `);

      return await this.findById(id);
    } catch (error) {
      logger.error("UserModel.updateStatus error:", error);
      throw error;
    }
  }

  /**
   * Get user permissions
   */
  static async getPermissions(userId) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), userId).query(`
          -- Get role permissions
          SELECT DISTINCT p.module, p.name, p.display_name
          FROM users u
          INNER JOIN role_permissions rp ON u.role_id = rp.role_id
          INNER JOIN permissions p ON rp.permission_id = p.id
          WHERE u.id = @userId
          
          UNION
          
          -- Get special permissions (granted)
          SELECT DISTINCT p.module, p.name, p.display_name
          FROM user_special_permissions usp
          INNER JOIN permissions p ON usp.permission_id = p.id
          WHERE usp.user_id = @userId AND usp.granted = 1
          
          EXCEPT
          
          -- Remove special permissions (revoked)
          SELECT DISTINCT p.module, p.name, p.display_name
          FROM user_special_permissions usp
          INNER JOIN permissions p ON usp.permission_id = p.id
          WHERE usp.user_id = @userId AND usp.granted = 0
        `);

      return result.recordset;
    } catch (error) {
      logger.error("UserModel.getPermissions error:", error);
      throw error;
    }
  }

  /**
   * Check if user has permission
   */
  static async hasPermission(userId, module, action) {
    try {
      const permissions = await this.getPermissions(userId);
      return permissions.some((p) => p.module === module && p.name === action);
    } catch (error) {
      logger.error("UserModel.hasPermission error:", error);
      throw error;
    }
  }
}

module.exports = UserModel;
