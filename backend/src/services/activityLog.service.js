const ActivityLogModel = require("../models/activityLog.model");
const logger = require("../utils/logger");

/**
 * Activity Log Service
 * Wrapper service for logging user activities
 */
class ActivityLogService {
  /**
   * Log user activity
   * @param {Object} data Activity data
   */
  static async log(data) {
    try {
      return await ActivityLogModel.create(data);
    } catch (error) {
      // Don't throw - logging should not break app flow
      logger.error("ActivityLogService.log error:", error);
    }
  }

  /**
   * Log action with request context
   * @param {Object} req Express request object
   * @param {Object} options Activity options
   */
  static async logAction(req, options) {
    const data = {
      userId: req.user?.id || null,
      action: options.action,
      module: options.module,
      description: options.description,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.get("user-agent"),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldValue: options.oldValue ? JSON.stringify(options.oldValue) : null,
      newValue: options.newValue ? JSON.stringify(options.newValue) : null,
      status: options.status || "success",
      errorMessage: options.errorMessage,
      durationMs: options.durationMs,
    };

    return await this.log(data);
  }

  /**
   * Get activity logs with filters
   * @param {Object} filters Filter options
   * @param {Object} pagination Pagination options
   */
  static async getAll(filters = {}, pagination = {}) {
    return await ActivityLogModel.getAll(filters, pagination);
  }
}

module.exports = ActivityLogService;
