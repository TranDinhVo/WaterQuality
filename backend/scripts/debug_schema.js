
const { connectDB, getPool, closeDB } = require('../src/config/database');
const fs = require('fs');
const path = require('path');

const debugSchema = async () => {
  try {
    await connectDB();
    const pool = getPool();
    
    // Get columns from information schema
    const result = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'administrative_divisions'
    `);
    
    let output = 'Columns:\n';
    result.recordset.forEach(col => {
        output += `- ${col.COLUMN_NAME} (${col.DATA_TYPE}, ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'})\n`;
    });
    
    fs.writeFileSync(path.join(__dirname, 'debug_output.txt'), output);
    console.log('Written to debug_output.txt');
    
  } catch (err) {
    fs.writeFileSync(path.join(__dirname, 'debug_output.txt'), 'Error: ' + err.message);
  } finally {
    await closeDB();
  }
};

debugSchema();
