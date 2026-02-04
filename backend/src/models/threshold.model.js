const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class ThresholdModel {
  static async getAll() {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .query("SELECT * FROM thresholds ORDER BY parameter");

      return result.recordset;
    } catch (error) {
      logger.error("ThresholdModel.getAll error:", error);
      throw error;
    }
  }

  static async getByParameter(parameter) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("parameter", sql.VarChar(50), parameter)
        .query("SELECT * FROM thresholds WHERE parameter = @parameter");

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("ThresholdModel.getByParameter error:", error);
      throw error;
    }
  }

  static async update(parameter, data) {
    try {
      const pool = getPool();

      const fields = [];
      const request = pool
        .request()
        .input("parameter", sql.VarChar(50), parameter);

      if (data.safeMin !== undefined) {
        fields.push("safe_min = @safeMin");
        request.input("safeMin", sql.Decimal(10, 4), data.safeMin);
      }

      if (data.safeMax !== undefined) {
        fields.push("safe_max = @safeMax");
        request.input("safeMax", sql.Decimal(10, 4), data.safeMax);
      }

      if (fields.length === 0) return null;

      fields.push("updated_at = dbo.GetVietnamTime()");

      await request.query(`
        UPDATE thresholds SET ${fields.join(", ")} WHERE parameter = @parameter
      `);

      return await this.getByParameter(parameter);
    } catch (error) {
      logger.error("ThresholdModel.update error:", error);
      throw error;
    }
  }
}

module.exports = ThresholdModel;
