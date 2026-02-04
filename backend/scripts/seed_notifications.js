const { connectDB, getPool, sql } = require("../src/config/database");
const { v4: uuidv4 } = require("uuid");
const logger = require("../src/utils/logger");

async function seedNotifications() {
  try {
    await connectDB();
    const pool = await getPool();
    
    console.log("Starting notification seed...");

    // Get the first available user to seed notifications for
    const userResult = await pool.request().query("SELECT TOP 1 id, username FROM users");
    
    if (userResult.recordset.length === 0) {
      console.log("No users found. Please seed users first.");
      return;
    }

    const user = userResult.recordset[0];
    console.log(`Seeding notifications for user: ${user.username} (${user.id})`);

    const notifications = [
      {
        type: "alert_quality",
        title: "Cảnh báo chất lượng nước - Sông Tô Lịch",
        message: "Chỉ số DO thấp dưới mức cho phép (2.5 mg/L). Cần kiểm tra ngay.",
        isRead: 0
      },
      {
        type: "report_new",
        title: "Báo cáo mới đã được duyệt",
        message: "Báo cáo chất lượng nước tháng 1/2026 đã được duyệt.",
        isRead: 1
      },
      {
        type: "system",
        title: "Bảo trì hệ thống",
        message: "Hệ thống sẽ bảo trì vào 00:00 ngày mai.",
        isRead: 0
      }
    ];

    for (const notif of notifications) {
      const id = uuidv4();
      await pool.request()
        .input("id", sql.VarChar(36), id)
        .input("userId", sql.VarChar(36), user.id)
        .input("type", sql.VarChar(50), notif.type)
        .input("title", sql.NVarChar(255), notif.title)
        .input("message", sql.NVarChar(1000), notif.message)
        .input("isRead", sql.Bit, notif.isRead)
        .query(`
          INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at)
          VALUES (@id, @userId, @type, @title, @message, @isRead, GETDATE())
        `);
    }

    console.log(`Successfully seeded ${notifications.length} notifications for user ${user.username}`);

  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    process.exit();
  }
}

seedNotifications();
