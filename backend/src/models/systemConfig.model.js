const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class SystemConfigModel {
  static async get(key) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("key", sql.VarChar(100), key)
        .query("SELECT * FROM system_config WHERE config_key = @key");

      const config = result.recordset[0];
      if (!config) return null;

      // Parse value based on type
      switch (config.config_type) {
        case "number":
          return parseFloat(config.config_value);
        case "boolean":
          return config.config_value === "true";
        case "json":
          return JSON.parse(config.config_value);
        default:
          return config.config_value;
      }
    } catch (error) {
      logger.error("SystemConfigModel.get error:", error);
      throw error;
    }
  }

  static async getAll() {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .query("SELECT * FROM system_config ORDER BY config_key");

      return result.recordset;
    } catch (error) {
      logger.error("SystemConfigModel.getAll error:", error);
      throw error;
    }
  }

  static async set(key, value, type, updatedBy) {
    try {
      const pool = getPool();

      const stringValue =
        typeof value === "object" ? JSON.stringify(value) : String(value);

      await pool
        .request()
        .input("key", sql.VarChar(100), key)
        .input("value", sql.NVarChar(sql.MAX), stringValue)
        .input("type", sql.VarChar(20), type)
        .input("updatedBy", sql.VarChar(36), updatedBy).query(`
          UPDATE system_config 
          SET config_value = @value,
              config_type = @type,
              updated_by = @updatedBy,
              updated_at = dbo.GetVietnamTime()
          WHERE config_key = @key
        `);
    } catch (error) {
      logger.error("SystemConfigModel.set error:", error);
      throw error;
    }
  }
}

module.exports = SystemConfigModel;
