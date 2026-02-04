const sql = require('mssql');
const path = require('path');
const bcrypt = require('bcryptjs');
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

    try {
        const pool = await new sql.ConnectionPool(dbConfig).connect();
        
        console.log('Generating hash for "Admin@123"...');
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('Admin@123', salt);
        console.log(`New Hash: ${hash}`);
        
        console.log('Resetting all users to "Admin@123"...');
        
        await pool.request()
            .input('hash', sql.VarChar(255), hash)
            .query(`
                UPDATE users 
                SET password_hash = @hash,
                    status = 'active',
                    failed_login_attempts = 0,
                    locked_until = NULL,
                    email_verified = 1
            `);
            
        const users = await pool.request().query("SELECT username, status FROM users");
        console.log('Updated Users:', users.recordset);
        
        await pool.close();
        console.log('Passwords reset successfully.');
    } catch (err) {
        console.error('Error:', err);
    }
}

main();
