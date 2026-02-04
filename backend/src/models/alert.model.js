const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class AlertModel {
  static async create(data) {
    try {
      const pool = getPool();

      const id = uuidv4();
      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("waterSourceId", sql.VarChar(36), data.waterSourceId)
        .input("waterQualityId", sql.VarChar(36), data.waterQualityId)
        .input("alertType", sql.VarChar(50), data.alertType)
        .input("severity", sql.VarChar(20), data.severity)
        .input("parametersExceeded", sql.VarChar(500), data.parametersExceeded)
        .input("message", sql.NVarChar(sql.MAX), data.message).query(`
          INSERT INTO alerts (
            id, water_source_id, water_quality_id, alert_type, severity,
            parameters_exceeded, message
          )
          VALUES (
            @id, @waterSourceId, @waterQualityId, @alertType, @severity,
            @parametersExceeded, @message
          )
        `);

      const result = await pool.request().input("id", sql.VarChar(36), id).query("SELECT * FROM alerts WHERE id = @id");
      return result.recordset[0];
    } catch (error) {
      logger.error("AlertModel.create error:", error);
      throw error;
    }
  }

  static async getAll(filters = {}, pagination = {}) {
    try {
      const pool = getPool();
      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      let query = `
        SELECT a.*, ws.name as water_source_name, ws.province, ws.district
        FROM alerts a
        INNER JOIN water_sources ws ON a.water_source_id = ws.id
        WHERE 1=1
      `;

      const request = pool.request();

      if (filters.severity) {
        query += " AND a.severity = @severity";
        request.input("severity", sql.VarChar(20), filters.severity);
      }

      if (filters.status) {
        query += " AND a.status = @status";
        request.input("status", sql.VarChar(20), filters.status);
      }

      // Count total
      const countResult = await request.query(
        `SELECT COUNT(*) as total FROM (${query}) as temp`
      );
      const total = countResult.recordset[0].total;

      // Get paginated data
      query += " ORDER BY a.created_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY";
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
      logger.error("AlertModel.getAll error:", error);
      throw error;
    }
  }

  static async getActive(filters = {}) {
    try {
      const pool = getPool();

      let query = `
        SELECT a.*, ws.name as water_source_name, ws.province, ws.district
        FROM alerts a
        INNER JOIN water_sources ws ON a.water_source_id = ws.id
        WHERE a.status = 'active'
      `;

      const request = pool.request();

      if (filters.severity) {
        query += " AND a.severity = @severity";
        request.input("severity", sql.VarChar(20), filters.severity);
      }

      if (filters.province) {
        query += " AND ws.province = @province";
        request.input("province", sql.VarChar(100), filters.province);
      }

      query += " ORDER BY a.created_at DESC";

      const result = await request.query(query);
      return result.recordset;
    } catch (error) {
      logger.error("AlertModel.getActive error:", error);
      throw error;
    }
  }

  static async updateStatus(id, status) {
    try {
      const pool = getPool();

      const fields = ["status = @status"];
      const request = pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("status", sql.VarChar(20), status);

      if (status === "resolved") {
        fields.push("resolved_at = dbo.GetVietnamTime()");
      }

      await request.query(`
        UPDATE alerts SET ${fields.join(", ")} WHERE id = @id
      `);
    } catch (error) {
      logger.error("AlertModel.updateStatus error:", error);
      throw error;
    }
  }
}

module.exports = AlertModel;
