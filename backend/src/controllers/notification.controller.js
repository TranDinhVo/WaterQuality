const { NotificationModel } = require("../models");
const { success, created, notFound } = require("../utils/responseHelper");
const logger = require("../utils/logger");

class NotificationController {
  static async getMyNotifications(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      
      const result = await NotificationModel.getByUserId(req.user.id, {
        page,
        limit,
      });

      const { data, pagination } = result;

      return success(res, {
        items: data,
        pagination: {
          ...pagination,
          hasNextPage: page < pagination.totalPages,
          hasPrevPage: page > 1,
          from: data.length > 0 ? (page - 1) * limit + 1 : 0,
          to: data.length > 0 ? (page - 1) * limit + data.length : 0,
        },
      });
    } catch (error) {
      logger.error("NotificationController.getMyNotifications error:", error);
      next(error);
    }
  }

  static async markAsRead(req, res, next) {
    try {
      await NotificationModel.markAsRead(req.params.id, req.user.id);
      return success(res, null, "Notification marked as read");
    } catch (error) {
      logger.error("NotificationController.markAsRead error:", error);
      next(error);
    }
  }

  static async markAllAsRead(req, res, next) {
    try {
      await NotificationModel.markAllAsRead(req.user.id);
      return success(res, null, "All notifications marked as read");
    } catch (error) {
      logger.error("NotificationController.markAllAsRead error:", error);
      next(error);
    }
  }

  static async getUnreadCount(req, res, next) {
    try {
      const count = await NotificationModel.getUnreadCount(req.user.id);
      return success(res, { count });
    } catch (error) {
      logger.error("NotificationController.getUnreadCount error:", error);
      next(error);
    }
  }
}

module.exports = NotificationController;
