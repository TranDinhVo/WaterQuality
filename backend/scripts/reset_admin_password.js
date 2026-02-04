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

        // Update admin password to 'Admin@123'
        // Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
        const newHash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
        
        await pool.request()
            .input('hash', sql.VarChar(255), newHash)
            .query("UPDATE users SET password_hash = @hash WHERE username = 'admin'");
            
        console.log('Admin password reset to Admin@123');
        
        const adminUser = await pool.request().query("SELECT id, username, password_hash FROM users WHERE username = 'admin'");
        console.log('Admin User:', adminUser.recordset);

        await pool.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

main();
