const sql = require('mssql');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const config = require('../src/config/config');

async function main() {
    const dbConfig = {
        server: config.database.server,
        port: config.database.port,
        user: config.database.user,
        password: config.database.password,
        database: 'WaterQualityDB',
        options: {
            encrypt: config.database.options.encrypt,
            trustServerCertificate: config.database.options.trustServerCertificate,
            enableArithAbort: true
        }
    };

    console.log(`Connecting to ${dbConfig.server}/${dbConfig.database}...`);
    
    try {
        const pool = await new sql.ConnectionPool(dbConfig).connect();
        console.log('Connected.');

        // Check Users
        const users = await pool.request().query('SELECT count(*) as count FROM users');
        console.log(`Users count: ${users.recordset[0].count}`);
        if (users.recordset[0].count > 0) {
            const userList = await pool.request().query('SELECT id, username FROM users');
            console.log('Users:', userList.recordset);
        }

        // Check Admin Divisions
        const provinces = await pool.request().query("SELECT count(*) as count FROM administrative_divisions WHERE level='province'");
        console.log(`Provinces count: ${provinces.recordset[0].count}`);
        
        const districts = await pool.request().query("SELECT count(*) as count FROM administrative_divisions WHERE level='district'");
        console.log(`Districts count: ${districts.recordset[0].count}`);
        
        const wards = await pool.request().query("SELECT count(*) as count FROM administrative_divisions WHERE level='ward'");
        console.log(`Wards count: ${wards.recordset[0].count}`);

        // Check Water Sources
        const sources = await pool.request().query('SELECT count(*) as count FROM water_sources');
        console.log(`Water Sources count: ${sources.recordset[0].count}`);
        
        // Verify conversion
        const sampleSource = await pool.request().query('SELECT TOP 1 name, province, district FROM water_sources');
        console.log('Sample Source:', sampleSource.recordset[0]);
        
        // Verify conversion failure
        const failedCode = await pool.request().query("SELECT * FROM administrative_divisions WHERE code = '724'");
        console.log('Admin Division 724:', failedCode.recordset);
        
        // Check admin user
        const adminUser = await pool.request().query("SELECT id, username, password_hash FROM users WHERE username = 'admin'");
        console.log('Admin User:', adminUser.recordset);

        await pool.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

main();
