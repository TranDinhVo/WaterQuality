require('dotenv').config();
const { connectDB, getPool, closeDB } = require('../src/config/database');

const check = async () => {
    try {
        await connectDB();
        const pool = getPool();
        const id = '618715DA-51D5-4CF8-885B-5C9BF69A1578';
        
        console.log(`Checking source: ${id}`);
        const countRes = await pool.request().query(`SELECT COUNT(*) as c FROM water_quality WHERE water_source_id = '${id}'`);
        console.log(`Quality Records Count: ${countRes.recordset[0].c}`);

        const sampleRes = await pool.request().query(`SELECT TOP 1 * FROM water_quality WHERE water_source_id = '${id}' ORDER BY measured_at DESC`);
        if (sampleRes.recordset.length > 0) {
            console.log('Latest record:', JSON.stringify(sampleRes.recordset[0], null, 2));
        } else {
            console.log('No records found.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await closeDB();
    }
};
check();
