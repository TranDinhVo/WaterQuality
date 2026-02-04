const { connectDB, getPool, closeDB, sql } = require("../src/config/database");

async function migrate() {
  try {
    console.log("Connecting to database...");
    await connectDB();
    const pool = getPool();

    console.log("Checking columns...");
    
    // Check if columns exist
    const checkColumns = await pool.request().query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'reports' AND COLUMN_NAME IN ('proof_image_url', 'resolution_params')
    `);

    const existingColumns = checkColumns.recordset.map(row => row.COLUMN_NAME);

    if (!existingColumns.includes('proof_image_url')) {
      console.log("Adding proof_image_url column...");
      await pool.request().query("ALTER TABLE reports ADD proof_image_url VARCHAR(500)");
      console.log("Added proof_image_url.");
    } else {
      console.log("proof_image_url already exists.");
    }

    if (!existingColumns.includes('resolution_params')) {
      console.log("Adding resolution_params column...");
      await pool.request().query("ALTER TABLE reports ADD resolution_params NVARCHAR(MAX)");
      console.log("Added resolution_params.");
    } else {
      console.log("resolution_params already exists.");
    }

    console.log("Migration completed successfully.");

  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await closeDB();
    process.exit(0);
  }
}

migrate();
