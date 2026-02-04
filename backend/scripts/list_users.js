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

    try {
        const pool = await new sql.ConnectionPool(dbConfig).connect();
        
        // Fetch users with their roles
        const result = await pool.request().query(`
            SELECT u.username, u.email, u.full_name, r.name as role
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            ORDER BY r.name, u.username
        `);
        
        console.log('\n--- SYSTEM ACCOUNTS ---');
        console.log('Username | Role | Full Name');
        console.log('----------------------------------------');
        result.recordset.forEach(u => {
            console.log(`${u.username.padEnd(10)} | ${u.role.padEnd(10)} | ${u.full_name}`);
        });
        console.log('\nDefault Password for all: Admin@123\n');
        
        await pool.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

main();
