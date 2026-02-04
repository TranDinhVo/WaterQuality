require('dotenv').config();
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');

const checkData = async () => {
    try {
        console.log('Connecting...');
        await connectDB();
        const pool = getPool();
        console.log('Connected.');

        // 1. Count total water quality records
        const countRes = await pool.request().query('SELECT COUNT(*) as total FROM water_quality');
        console.log('Total water_quality records:', countRes.recordset[0].total);

        // 2. Check for the specific ID in the screenshot
        const targetId = '10000000-0000-0000-0004-000000000001';
        const sourceRes = await pool.request()
            .input('id', sql.VarChar(36), targetId)
            .query('SELECT id, name FROM water_sources WHERE id = @id');
        
        if (sourceRes.recordset.length === 0) {
            console.log(`Target source ${targetId} NOT FOUND.`);
        } else {
            console.log(`Target source ${targetId} found: ${sourceRes.recordset[0].name}`);
            
            const historyRes = await pool.request()
                .input('sourceId', sql.VarChar(36), targetId)
                .query('SELECT COUNT(*) as count FROM water_quality WHERE water_source_id = @sourceId');
            console.log(`History records for target source: ${historyRes.recordset[0].count}`);
        }

        // 3. List some sources that DO have data
        const nonEmptyRes = await pool.request().query(`
            SELECT TOP 5 water_source_id, COUNT(*) as c 
            FROM water_quality 
            GROUP BY water_source_id 
            ORDER BY c DESC
        `);
        // 4. Check schema
        console.log('--- Schema for water_quality ---');
        const schemaRes = await pool.request()
            .input('tableName', sql.NVarChar(128), 'water_quality')
            .query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = @tableName");
        console.log(schemaRes.recordset.map(r => r.COLUMN_NAME).join(', '));
        
    } catch (err) {
        console.error('Check failed:', err);
    } finally {
        await closeDB();
    }
};

checkData();
