
const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class ReportHistoryModel {
  static async create(data) {
    try {
      const pool = getPool();

      const id = uuidv4();
      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("reportId", sql.VarChar(36), data.reportId)
        .input("oldStatus", sql.VarChar(20), data.oldStatus)
        .input("newStatus", sql.VarChar(20), data.newStatus)
        .input("changedBy", sql.VarChar(36), data.changedBy)
        .input("notes", sql.NVarChar(sql.MAX), data.notes).query(`
          INSERT INTO report_history (id, report_id, old_status, new_status, changed_by, notes)
          VALUES (@id, @reportId, @oldStatus, @newStatus, @changedBy, @notes)
        `);

      // Fetch back (good for confirmation)
      const result = await pool.request().input("id", sql.VarChar(36), id).query("SELECT * FROM report_history WHERE id = @id");
      return result.recordset[0];
    } catch (error) {
      logger.error("ReportHistoryModel.create error:", error);
      throw error;
    }
  }

  static async getByReportId(reportId) {
    try {
      const pool = getPool();

      const result = await pool
        .request()
        .input("reportId", sql.VarChar(36), reportId).query(`
          SELECT rh.*, u.username, u.full_name
          FROM report_history rh
          LEFT JOIN users u ON rh.changed_by = u.id
          WHERE rh.report_id = @reportId
          ORDER BY rh.changed_at DESC
        `);

      return result.recordset;
    } catch (error) {
      logger.error("ReportHistoryModel.getByReportId error:", error);
      throw error;
    }
  }
}

module.exports = ReportHistoryModel;
