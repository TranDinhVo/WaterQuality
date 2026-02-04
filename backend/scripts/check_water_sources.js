const { connectDB, getPool, closeDB } = require('../src/config/database');

async function checkWaterSources() {
    try {
        console.log('Connecting to database...');
        await connectDB();
        const pool = getPool();
        
        const result = await pool.request().query('SELECT COUNT(*) as count FROM water_sources');
        const count = result.recordset[0].count;
        
        console.log(`\n✓ Water sources count: ${count}`);
        
        if (count === 0) {
            console.log('\n❌ No water sources found in database!');
            console.log('   You need to run the seed script: database/data.sql');
        } else {
            console.log('\n✓ Database has water sources!');
            
            // Show sample data
            const sample = await pool.request().query('SELECT TOP 5 id, name, type, province, district FROM water_sources ORDER BY created_at DESC');
            console.log('\nSample water sources:');
            sample.recordset.forEach(ws => {
                console.log(`  - ${ws.name} (${ws.type}) - ${ws.district}, ${ws.province}`);
            });
        }
        
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await closeDB();
    }
}

checkWaterSources();
