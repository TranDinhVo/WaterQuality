const { connectDB, getPool, sql } = require("../src/config/database");

async function checkNotifications() {
  try {
    await connectDB();
    const pool = await getPool();

    console.log("Checking users...");
    const userResult = await pool.request().query("SELECT id, email FROM users");
    console.log(`Found ${userResult.recordset.length} users.`);
    
    for (const user of userResult.recordset) {
        console.log(`--- Checking notifications for user: ${user.email} (${user.id}) ---`);
        
        // Count notifications
        const countResult = await pool.request()
            .input("userId", sql.VarChar(36), user.id)
            .query("SELECT COUNT(*) as count FROM notifications WHERE user_id = @userId");
        
        console.log(`Total Notifications: ${countResult.recordset[0].count}`);

        if (countResult.recordset[0].count > 0) {
            // Get latest
            const latest = await pool.request()
                .input("userId", sql.VarChar(36), user.id)
                .query("SELECT TOP 5 * FROM notifications WHERE user_id = @userId ORDER BY created_at DESC");
            
            console.log("Latest 5 notifications:");
            console.table(latest.recordset);
        }
        
        // Clean up data for this user? No, just check.
    }

  } catch (error) {
    console.error("Check failed:", error);
  } finally {
    process.exit();
  }
}

checkNotifications();
