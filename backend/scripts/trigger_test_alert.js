const { connectDB, getPool, sql } = require("../src/config/database");
// Axios requirement removed 
// However, since we are in a script, we can reuse service logic or just insert directly.
// But valid flow is: input quality -> evaluate -> if bad -> create alert -> notify.
// The best way to integration test is to call the controller or reuse the logic.
// Let's try to mimic the controller logic in this script for simplicity, or just insert the ALERT directly which triggers the notification?
// Wait, NotificationService.notifyQualityAlert(alert) is what we need to call.
// So we can just create a fake alert object and call the service.

const NotificationService = require('../src/services/notification.service');
const { UserModel, WaterSourceModel } = require('../src/models');
const { v4: uuidv4 } = require('uuid');

async function triggerTestAlert() {
  try {
    await connectDB();
    const pool = await getPool();

    console.log("Starting test alert trigger...");

    // 1. Get a user
    let userResult = await pool.request()
      .input("email", sql.NVarChar(255), "admin@watersystem.vn")
      .query("SELECT id, email FROM users WHERE email = @email");
    
    if (userResult.recordset.length === 0) {
      console.log("User 'admin@watersystem.vn' not found. Falling back to any user.");
      userResult = await pool.request().query("SELECT TOP 1 id, email FROM users");
    }

    if (userResult.recordset.length === 0) {
      console.log("No users found.");
      return;
    }
    const user = userResult.recordset[0];
    console.log(`Target User: ${user.email}`);

    // 2. Get a water source
    const sourceResult = await pool.request().query("SELECT TOP 1 id, name FROM water_sources");
    let sourceId, sourceName;
    if (sourceResult.recordset.length === 0) {
        console.log("No water sources found, creating dummy source...");
        sourceId = uuidv4();
        sourceName = "Test Water Source";
        // Create dummy source if needed, or just fake the ID if foreign keys allow (usually strict).
        // Let's just create one to be safe
        await pool.request()
            .input("id", sql.VarChar(36), sourceId)
            .input("name", sql.NVarChar(255), sourceName)
            .query("INSERT INTO water_sources (id, name, created_at) VALUES (@id, @name, GETDATE())");
    } else {
        sourceId = sourceResult.recordset[0].id;
        sourceName = sourceResult.recordset[0].name;
    }
    console.log(`Target Source: ${sourceName}`);

    // 3. Ensure user is SUBSCRIBED to this source
    // First check if subscription exists
    const subCheck = await pool.request()
        .input("userId", sql.VarChar(36), user.id)
        .input("sourceId", sql.VarChar(36), sourceId)
        .query("SELECT * FROM subscriptions WHERE user_id = @userId AND water_source_id = @sourceId");
    
    if (subCheck.recordset.length === 0) {
        console.log("Subscribing user to water source...");
        await pool.request()
            .input("id", uuidv4())
            .input("userId", sql.VarChar(36), user.id)
            .input("sourceId", sql.VarChar(36), sourceId)
            .query("INSERT INTO subscriptions (id, user_id, water_source_id, created_at) VALUES (@id, @userId, @sourceId, GETDATE())");
    }

    // 4. Create a Fake Alert Object
    const fakeAlert = {
      id: uuidv4(),
      water_source_id: sourceId, // Note: Service usually expects snake_case properties from DB or camelCase?
      // NotificationService.notifyQualityAlert uses: alert.water_source_id and alert.message
      message: `TEST ALERT: Serious contamination detected at ${sourceName}. DO Level: 0.5 mg/L (Critical).`,
      created_at: new Date()
    };

    console.log("Simulating alert notification...");
    
    // 5. Call NotificationService
    await NotificationService.notifyQualityAlert(fakeAlert);

    console.log("Notification simulation complete. Check database 'notifications' table and your email (if configured).");

  } catch (error) {
    console.error("Trigger failed:", error);
  } finally {
    process.exit();
  }
}

triggerTestAlert();
