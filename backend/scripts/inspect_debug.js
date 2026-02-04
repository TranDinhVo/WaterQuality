const { getPool, connectDB, closeDB } = require('../src/config/database');
const fs = require('fs');

async function inspect() {
  try {
    await connectDB();
    const pool = getPool();
    
    const output = {};

    // Check users status constraints
    const usersConstraints = await pool.request().query(`
      SELECT definition 
      FROM sys.check_constraints 
      WHERE parent_object_id = OBJECT_ID('users')
    `);
    output.usersConstraints = usersConstraints.recordset;

    // Check if 'deleted' is already a value in the column (unlikely if constrained)
    
    // Write to file
    fs.writeFileSync('debug_final.json', JSON.stringify(output, null, 2));
    console.log("Written to debug_final.json");

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

inspect();
