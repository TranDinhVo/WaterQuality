const { getPool, connectDB, closeDB } = require('../src/config/database');

async function fix() {
  try {
    console.log("Connecting...");
    await connectDB();
    const pool = getPool();

    console.log("Dropping trigger tr_reports_insert...");
    // SQL Server syntax: DROP TRIGGER [IF EXISTS] name
    // IF EXISTS is supported in newer versions. For safety, we can use try cases or conditional drop.
    try {
        await pool.query("DROP TRIGGER tr_reports_insert");
        console.log("✓ Dropped tr_reports_insert");
    } catch (e) {
        console.log("Error dropping tr_reports_insert (might not exist):", e.message);
    }

    // Check for other triggers just in case
    console.log("Checking for other triggers...");
    const triggers = await pool.request().query(`
        SELECT sysobjects.name AS TriggerName, s.name AS TableName
        FROM sysobjects 
        INNER JOIN sys.tables s ON sysobjects.parent_obj = s.object_id 
        WHERE sysobjects.type = 'TR'
    `);
    
    if (triggers.recordset.length > 0) {
        console.log("Remaining triggers found:");
        triggers.recordset.forEach(t => console.log(` - ${t.TriggerName} on ${t.TableName}`));
        
        // Suggest dropping them if they look like auto-generation triggers that conflict with our logic
        // For now, only reports was the issue.
    } else {
        console.log("No other triggers found.");
    }

    await closeDB();
    console.log("Done.");
  } catch (err) {
    console.error("Fatal Error:", err);
  }
}

fix();
