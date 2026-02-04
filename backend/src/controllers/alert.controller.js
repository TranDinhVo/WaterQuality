const { AlertModel } = require("../models");
const { success, created, notFound } = require("../utils/responseHelper");
const logger = require("../utils/logger");

class AlertController {
  static async getAll(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      
      const filters = {
        severity: req.query.severity,
        status: req.query.status,
      };

      const result = await AlertModel.getAll(filters, { page, limit });
      const { data, pagination } = result;

      return success(res, {
        items: data,
        pagination: {
          ...pagination,
          hasNextPage: page < pagination.totalPages,
          hasPrevPage: page > 1,
        },
      });
    } catch (error) {
      logger.error("AlertController.getAll error:", error);
      next(error);
    }
  }

  static async getActive(req, res, next) {
    try {
      const filters = {
        severity: req.query.severity,
        province: req.query.province,
      };

      const alerts = await AlertModel.getActive(filters);

      return success(res, alerts);
    } catch (error) {
      logger.error("AlertController.getActive error:", error);
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      await AlertModel.updateStatus(req.params.id, status);

      return success(res, null, "Alert status updated successfully");
    } catch (error) {
      logger.error("AlertController.updateStatus error:", error);
      next(error);
    }
  }
}

module.exports = AlertController;
