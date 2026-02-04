const { NotificationModel, UserModel } = require("../models");
const EmailService = require("./email.service");
const logger = require("../utils/logger");

class NotificationService {
  static async notifyNewReport(report) {
    try {
      // Get all agency and admin users
      const users = await UserModel.getAll({ role: "agency" });
      const admins = await UserModel.getAll({ role: "admin" });
      const allUsers = [...users, ...admins];

      for (const user of allUsers) {
        // Filter by managed area for agency
        if (user.role === "agency" && user.managed_area !== report.province) {
          continue;
        }

        await NotificationModel.create({
          userId: user.id,
          type: "report_new",
          title: `Báo cáo mới ${report.code}`,
          message: `Báo cáo mới ở ${report.province}, mức độ: ${report.priority_level}`,
          relatedId: report.id,
          relatedType: "report",
        });
      }

      logger.info(`Notifications sent for report ${report.code}`);
    } catch (error) {
      logger.error("NotificationService.notifyNewReport error:", error);
    }
  }

  static async notifyQualityAlert(alert) {
    try {
    // Get subscribed users
    const { SubscriptionModel } = require("../models");
    logger.info(`Fetching subscribers for water source: ${alert.water_source_id}`); 
    const subs = await SubscriptionModel.findByWaterSourceId(
      alert.water_source_id
    );
    logger.info(`Found ${subs ? subs.length : 0} subscribers`);

    for (const sub of subs) {
        // Create in-app notification
        await NotificationModel.create({
          userId: sub.user_id,
          type: "alert_quality",
          title: "Cảnh báo chất lượng nước",
          message: alert.message,
          relatedId: alert.id,
          relatedType: "alert",
        });

        // Send email notification
        try {
          const user = await UserModel.findById(sub.user_id);
          if (user && user.email) {
            await EmailService.sendAlertEmail(user, alert);
          }
        } catch (emailError) {
          logger.error(`Failed to send email to user ${sub.user_id}:`, emailError);
        }
      }
    } catch (error) {
      logger.error("NotificationService.notifyQualityAlert error:", error);
    }
  }
}

module.exports = NotificationService;
