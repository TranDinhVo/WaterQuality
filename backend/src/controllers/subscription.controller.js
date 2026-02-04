const { SubscriptionModel } = require("../models");
const { success, created, badRequest } = require("../utils/responseHelper");
const logger = require("../utils/logger");

class SubscriptionController {
  /**
   * Get current user's subscriptions
   */
  static async getMySubscriptions(req, res, next) {
    try {
      const subscriptions = await SubscriptionModel.findByUserId(req.user.id);
      return success(res, subscriptions);
    } catch (error) {
      logger.error("SubscriptionController.getMySubscriptions error:", error);
      next(error);
    }
  }

  /**
   * Create new subscription
   */
  static async create(req, res, next) {
    try {
      const { waterSourceId, notifyAlert, notifyQualityChange } = req.body;

      if (!waterSourceId) {
        return badRequest(res, "Water source ID is required");
      }

      const subscription = await SubscriptionModel.create({
        userId: req.user.id,
        waterSourceId,
        notifyAlert,
        notifyQualityChange,
      });

      return created(res, subscription, "Subscription created successfully");
    } catch (error) {
      // Handle duplicate subscription
      if (error.number === 2627) {
        return badRequest(res, "You are already subscribed to this water source");
      }
      logger.error("SubscriptionController.create error:", error);
      next(error);
    }
  }

  /**
   * Delete subscription
   */
  static async delete(req, res, next) {
    try {
      const { waterSourceId } = req.params;

      await SubscriptionModel.delete(req.user.id, waterSourceId);

      return success(res, null, "Subscription deleted successfully");
    } catch (error) {
      logger.error("SubscriptionController.delete error:", error);
      next(error);
    }
  }
}

module.exports = SubscriptionController;
