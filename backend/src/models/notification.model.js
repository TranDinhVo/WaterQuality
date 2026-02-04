const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class NotificationModel {
  static async create(data) {
    try {
      const pool = getPool();

      const id = uuidv4();
      
      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("userId", sql.VarChar(36), data.userId)
        .input("type", sql.VarChar(50), data.type)
        .input("title", sql.NVarChar(255), data.title)
        .input("message", sql.NVarChar(sql.MAX), data.message)
        .input("relatedId", sql.VarChar(36), data.relatedId)
        .input("relatedType", sql.VarChar(50), data.relatedType).query(`
          INSERT INTO notifications (id, user_id, type, title, message, related_id, related_type)
          VALUES (@id, @userId, @type, @title, @message, @relatedId, @relatedType)
        `);

      // Return the created object logic (or fetch if needed, but for notifications, constructing is usually fine as there are no computed columns like timestamps that we critically need immediately, although created_at is useful).
      // Let's fetch to be safe and standard.
      const result = await pool.request().input("id", sql.VarChar(36), id).query("SELECT * FROM notifications WHERE id = @id");
      return result.recordset[0];
    } catch (error) {
      logger.error("NotificationModel.create error:", error);
      throw error;
    }
  }

  static async getByUserId(userId, pagination = {}) {
    try {
      const pool = getPool();

      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      const countResult = await pool
        .request()
        .input("userId", sql.VarChar(36), userId)
        .query(
          "SELECT COUNT(*) as total FROM notifications WHERE user_id = @userId"
        );

      const total = countResult.recordset[0].total;

      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), userId)
        .input("offset", sql.Int, offset)
        .input("limit", sql.Int, limit).query(`
          SELECT * FROM notifications 
          WHERE user_id = @userId 
          ORDER BY created_at DESC 
          OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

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
      logger.error("NotificationModel.getByUserId error:", error);
      throw error;
    }
  }

  static async markAsRead(id, userId) {
    try {
      const pool = getPool();

      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("userId", sql.VarChar(36), userId).query(`
          UPDATE notifications 
          SET is_read = 1, read_at = dbo.GetVietnamTime()
          WHERE id = @id AND user_id = @userId
        `);
    } catch (error) {
      logger.error("NotificationModel.markAsRead error:", error);
      throw error;
    }
  }

  static async markAllAsRead(userId) {
    try {
      const pool = getPool();

      await pool.request().input("userId", sql.VarChar(36), userId).query(`
          UPDATE notifications 
          SET is_read = 1, read_at = dbo.GetVietnamTime()
          WHERE user_id = @userId AND is_read = 0
        `);
    } catch (error) {
      logger.error("NotificationModel.markAllAsRead error:", error);
      throw error;
    }
  }

  static async getUnreadCount(userId) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), userId)
        .query(
          "SELECT COUNT(*) as count FROM notifications WHERE user_id = @userId AND is_read = 0"
        );

      return result.recordset[0].count;
    } catch (error) {
      logger.error("NotificationModel.getUnreadCount error:", error);
      throw error;
    }
  }
}

module.exports = NotificationModel;
