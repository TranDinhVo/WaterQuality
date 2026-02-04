require('dotenv').config();
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');

const inspect = async () => {
    try {
        await connectDB();
        const pool = getPool();
        const res = await pool.request().query("SELECT * FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_NAME = 'administrative_divisions'");
        console.log('CONSTRAINTS:', JSON.stringify(res.recordset));
        
        const res2 = await pool.request().query("SELECT * FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_NAME = 'administrative_divisions'");
        console.log('KEY COLS:', JSON.stringify(res2.recordset));
    } catch (err) {
        console.error(err);
    } finally {
        await closeDB();
    }
};
inspect();
