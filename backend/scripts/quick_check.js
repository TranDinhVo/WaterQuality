const { connectDB, getPool, closeDB } = require('../src/config/database');

async function quickCheck() {
    try {
        await connectDB();
        const pool = getPool();
        const result = await pool.request().query('SELECT COUNT(*) as count FROM water_sources');
        console.log('COUNT:', result.recordset[0].count);
        await closeDB();
        process.exit(0);
    } catch (err) {
        console.error('ERROR:', err.message);
        process.exit(1);
    }
}

quickCheck();
