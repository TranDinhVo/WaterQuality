
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');

const seedSimple = async () => {
    try {
        console.log('Connecting...');
        await connectDB();
        const pool = getPool();
        console.log('Connected. Inserting dummy record...');
        
        await pool.request()
            .input('id', sql.VarChar(36), 'TEST_001')
            .input('name', sql.NVarChar(255), 'Test Province')
            .input('code', sql.VarChar(20), 'TEST_001')
            .input('level', sql.VarChar(20), 'province')
            .query(`
                INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at, updated_at)
                VALUES (@id, @name, @code, @level, NULL, GETDATE(), GETDATE())
            `);
            
        console.log('Insert successful.');
        
        const result = await pool.request().query("SELECT * FROM administrative_divisions WHERE id = 'TEST_001'");
        console.log('Fetched record:', result.recordset[0]);
        
        // Clean up
        await pool.request().query("DELETE FROM administrative_divisions WHERE id = 'TEST_001'");
        console.log('Cleaned up.');
        
    } catch (err) {
        console.error('Simple seed failed:', err);
    } finally {
        await closeDB();
    }
};

seedSimple();
