const nodemailer = require("nodemailer");
const config = require("../config/config");
const logger = require("../utils/logger");

class EmailService {
  static transporter = nodemailer.createTransport(config.email);

  static async sendWelcomeEmail(user) {
    try {
      await this.transporter.sendMail({
        from: config.email.from,
        to: user.email,
        subject: "Welcome to Water Quality System",
        html: `<h1>Xin chào ${user.full_name}!</h1><p>Welcome to the system.</p>`,
      });
      logger.info(`Welcome email sent to ${user.email}`);
    } catch (error) {
      logger.error("Send welcome email error:", error);
    }
  }

  static async sendAlertEmail(user, alert) {
    try {
      await this.transporter.sendMail({
        from: config.email.from,
        to: user.email,
        subject: `⚠️ Cảnh báo chất lượng nước`,
        html: `<h2>${alert.message}</h2>`,
      });
    } catch (error) {
      logger.error("Send alert email error:", error);
    }
  }

  static async sendReportUpdateEmail(user, report, oldStatus, newStatus) {
    try {
      const statusLabels = {
        new: 'Mới',
        processing: 'Đang xử lý',
        checked: 'Đã kiểm tra',
        completed: 'Hoàn thành',
        rejected: 'Từ chối'
      };
      
      await this.transporter.sendMail({
        from: config.email.from,
        to: user.email,
        subject: `📋 Cập nhật báo cáo #${report.code}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1890ff;">Thông báo cập nhật báo cáo</h2>
            <p>Xin chào <strong>${user.full_name || user.username}</strong>,</p>
            <p>Báo cáo của bạn đã được cập nhật trạng thái:</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; background: #f9f9f9;"><strong>Mã báo cáo:</strong></td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.code}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; background: #f9f9f9;"><strong>Trạng thái cũ:</strong></td>
                <td style="padding: 10px; border: 1px solid #ddd;">${statusLabels[oldStatus] || oldStatus}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd; background: #f9f9f9;"><strong>Trạng thái mới:</strong></td>
                <td style="padding: 10px; border: 1px solid #ddd; color: ${newStatus === 'completed' ? '#52c41a' : '#1890ff'}; font-weight: bold;">
                  ${statusLabels[newStatus] || newStatus}
                </td>
              </tr>
            </table>
            <p>Truy cập hệ thống để xem chi tiết: <a href="${config.app.frontendUrl}/reports/${report.id}">Xem báo cáo</a></p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #999; font-size: 12px;">Đây là email tự động từ hệ thống Quản lý chất lượng nước.</p>
          </div>
        `,
      });
      logger.info(`Report update email sent to ${user.email}`);
    } catch (error) {
      logger.error("Send report update email error:", error);
    }
  }
}

module.exports = EmailService;
