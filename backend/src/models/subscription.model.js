const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class SubscriptionModel {
  static async create(data) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), data.userId)
        .input("waterSourceId", sql.VarChar(36), data.waterSourceId)
        .input("notifyAlert", sql.Bit, data.notifyAlert !== false ? 1 : 0)
        .input(
          "notifyQualityChange",
          sql.Bit,
          data.notifyQualityChange !== false ? 1 : 0
        ).query(`
          INSERT INTO subscriptions (user_id, water_source_id, notify_alert, notify_quality_change)
          VALUES (@userId, @waterSourceId, @notifyAlert, @notifyQualityChange)
        `);

      // Fetch inserted record
      const checkResult = await pool
        .request()
        .input("userId", sql.VarChar(36), data.userId)
        .input("waterSourceId", sql.VarChar(36), data.waterSourceId).query(`
          SELECT * FROM subscriptions 
          WHERE user_id = @userId AND water_source_id = @waterSourceId
        `);

      return checkResult.recordset[0];
    } catch (error) {
      logger.error("SubscriptionModel.create error:", error);
      throw error;
    }
  }
  static async findByUserId(userId) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("userId", sql.VarChar(36), userId).query(`
          SELECT s.*, ws.name as water_source_name, ws.province, ws.district
          FROM subscriptions s
          INNER JOIN water_sources ws ON s.water_source_id = ws.id
          WHERE s.user_id = @userId
        `);

      return result.recordset;
    } catch (error) {
      logger.error("SubscriptionModel.findByUserId error:", error);
      throw error;
    }
  }

  static async findByWaterSourceId(waterSourceId) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("waterSourceId", sql.VarChar(36), waterSourceId)
        .query("SELECT * FROM subscriptions WHERE water_source_id = @waterSourceId");

      return result.recordset;
    } catch (error) {
      logger.error("SubscriptionModel.findByWaterSourceId error:", error);
      throw error;
    }
  }

  static async delete(userId, waterSourceId) {
    try {
      const pool = getPool();

      await pool
        .request()
        .input("userId", sql.VarChar(36), userId)
        .input("waterSourceId", sql.VarChar(36), waterSourceId)
        .query(
          "DELETE FROM subscriptions WHERE user_id = @userId AND water_source_id = @waterSourceId"
        );
    } catch (error) {
      logger.error("SubscriptionModel.delete error:", error);
      throw error;
    }
  }
}

module.exports = SubscriptionModel;
