const { connectDB, getPool } = require('../src/config/database');

async function checkSchema() {
  try {
    await connectDB();
    const pool = getPool();
    const res = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'water_sources'");
    console.log('COLUMNS:', res.recordset.map(r => r.COLUMN_NAME));
    
    // Also check first record to see if code is populated
    const data = await pool.request().query("SELECT TOP 1 * FROM water_sources");
    console.log('FIRST RECORD:', data.recordset[0]);
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkSchema();
