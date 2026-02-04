
const { connectDB, getPool, closeDB } = require('../src/config/database');
const logger = require('../src/utils/logger');

const inspect = async () => {
  try {
    await connectDB();
    const pool = getPool();
    const result = await pool.request().query("SELECT TOP 1 * FROM administrative_divisions");
    
    if (result.recordset.length > 0) {
      console.log('Columns:', Object.keys(result.recordset[0]));
      console.log('Sample Row:', result.recordset[0]);
    } else {
      // If empty, try to get schema from information_schema
      const schema = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'administrative_divisions'");
      console.log('Schema Columns:', schema.recordset.map(r => r.COLUMN_NAME));
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await closeDB();
  }
};

inspect();
