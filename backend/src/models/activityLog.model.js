const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class ActivityLogModel {
  static async create(data) {
    try {
      const pool = getPool();

      const id = uuidv4();
      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("userId", sql.VarChar(36), data.userId)
        .input("action", sql.VarChar(50), data.action)
        .input("module", sql.VarChar(50), data.module)
        .input("description", sql.NVarChar(500), data.description)
        .input("ipAddress", sql.VarChar(45), data.ipAddress)
        .input("userAgent", sql.VarChar(500), data.userAgent)
        .input("requestMethod", sql.VarChar(10), data.requestMethod)
        .input("requestUrl", sql.VarChar(500), data.requestUrl)
        .input("oldValue", sql.NVarChar(sql.MAX), data.oldValue)
        .input("newValue", sql.NVarChar(sql.MAX), data.newValue)
        .input("status", sql.VarChar(20), data.status)
        .input("errorMessage", sql.NVarChar(sql.MAX), data.errorMessage)
        .input("durationMs", sql.Int, data.durationMs).query(`
          INSERT INTO activity_logs (
            id, user_id, action, module, description, ip_address, user_agent,
            request_method, request_url, old_value, new_value, status,
            error_message, duration_ms
          )
          VALUES (
            @id, @userId, @action, @module, @description, @ipAddress, @userAgent,
            @requestMethod, @requestUrl, @oldValue, @newValue, @status,
            @errorMessage, @durationMs
          )
        `);

      // Ideally we don't need to fetch log back, just return what we have + id
      return { id, ...data };
    } catch (error) {
      logger.error("ActivityLogModel.create error:", error);
      // Don't throw - logging should not break app flow
    }
  }

  static async getAll(filters = {}, pagination = {}) {
    try {
      const pool = getPool();

      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      let query = `
        SELECT al.*, u.username, u.full_name
        FROM activity_logs al
        LEFT JOIN users u ON al.user_id = u.id
        WHERE 1=1
      `;

      const request = pool.request();

      if (filters.userId) {
        query += " AND al.user_id = @userId";
        request.input("userId", sql.VarChar(36), filters.userId);
      }

      if (filters.action) {
        query += " AND al.action = @action";
        request.input("action", sql.VarChar(50), filters.action);
      }

      if (filters.module) {
        query += " AND al.module = @module";
        request.input("module", sql.VarChar(50), filters.module);
      }

      // Count total
      const countResult = await request.query(
        `SELECT COUNT(*) as total FROM (${query}) as temp`
      );
      const total = countResult.recordset[0].total;

      // Get paginated data
      query +=
        " ORDER BY al.created_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY";
      request.input("offset", sql.Int, offset);
      request.input("limit", sql.Int, limit);

      const result = await request.query(query);

      return {
        data: result.recordset,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error("ActivityLogModel.getAll error:", error);
      throw error;
    }
  }
}

module.exports = ActivityLogModel;
