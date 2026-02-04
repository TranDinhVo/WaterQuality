const { getPool, connectDB, closeDB } = require('../src/config/database');
const fs = require('fs');
const path = require('path');

// Helper to remove comments and split by GO
function parseSqlFile(content) {
    return content.split(/^\s*GO\s*$/im).filter(batch => batch.trim().length > 0);
}

async function fix() {
  try {
    console.log("Connecting...");
    await connectDB();
    const pool = getPool();

    const sqlPath = path.join(__dirname, '../../database/fix_timezone.sql');
    console.log(`Reading ${sqlPath}...`);
    let content = fs.readFileSync(sqlPath, 'utf8').replace(/^\uFEFF/, '');
    
    const batches = parseSqlFile(content);
    console.log(`Found ${batches.length} batches. Executing...`);

    for (const batch of batches) {
        try {
            await pool.request().query(batch);
            process.stdout.write('.');
        } catch (err) {
            console.error('\nError executing batch:', err.message);
            // Continue if error is just "already exists" or similar, though fix_timezone.sql handles drops
        }
    }
    console.log("\nDone.");

    await closeDB();
  } catch (err) {
    console.error("Fatal Error:", err);
  }
}

fix();
