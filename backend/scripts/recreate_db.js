const sql = require('mssql');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const config = require('../src/config/config');

// Helper to remove comments and split by GO
function parseSqlFile(content) {
    // We only need to split by GO. SQL Server handles -- and /* */ comments fine.
    // However, GO must be on its own line.
    
    // Split by GO case insensitive, allowing whitespace around
    return content.split(/^\s*GO\s*$/im).filter(batch => batch.trim().length > 0);
}

async function executeBatch(pool, batch) {
    try {
        await pool.request().query(batch);
        process.stdout.write('.');
    } catch (err) {
        console.error('\nError executing batch:');
        fs.writeFileSync('failed_batch.sql', batch);
        console.error('Batch saved to failed_batch.sql');
        console.error(batch.substring(0, 200) + '...');
        console.error(err);
        throw err;
    }
}

async function runScript(pool, filePath) {
    console.log(`\nReading ${filePath}...`);
    let content = fs.readFileSync(filePath, 'utf8');
    // Strip BOM if present
    content = content.replace(/^\uFEFF/, '');
    
    const batches = parseSqlFile(content);
    console.log(`Found ${batches.length} batches.`);
    
    for (const batch of batches) {
        // If the batch contains "USE master", we should switch? 
        // mssql driver usually maintains connection to the DB specified in config.
        // However, we can execute "USE WaterQualityDB" to switch context for the current connection.
        await executeBatch(pool, batch);
    }
    console.log('\nDone.');
}

async function main() {
    // 1. Config for Master
    const masterConfig = {
        server: config.database.server,
        port: config.database.port,
        user: config.database.user,
        password: config.database.password,
        database: 'master',
        options: {
            encrypt: config.database.options.encrypt,
            trustServerCertificate: config.database.options.trustServerCertificate,
            enableArithAbort: true
        }
    };

    console.log(`Connecting to ${masterConfig.server} as ${masterConfig.user}...`);
    
    let pool = null;
    try {
        // 2. Connect to Master and Re-create DB
        pool = await new sql.ConnectionPool(masterConfig).connect();
        console.log('Connected to master.');

        console.log('Dropping and re-creating WaterQualityDB...');
        await pool.query(`
            IF EXISTS (SELECT name FROM sys.databases WHERE name = 'WaterQualityDB')
            BEGIN
                ALTER DATABASE WaterQualityDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
                DROP DATABASE WaterQualityDB;
            END
            CREATE DATABASE WaterQualityDB COLLATE Vietnamese_CI_AS;
        `);
        console.log('Database WaterQualityDB created with Vietnamese_CI_AS collation.');
        
        await pool.close();
        
        // 3. Connect to WaterQualityDB
        const dbConfig = { ...masterConfig, database: 'WaterQualityDB' };
        pool = await new sql.ConnectionPool(dbConfig).connect();
        console.log('Connected to WaterQualityDB.');

        // 4. Run Scripts
        
        // db.sql - Skip the DB creation parts
        const dbSqlPath = path.join(__dirname, '../../database/db.sql');
        console.log(`\nReading ${dbSqlPath}...`);
        let dbContent = fs.readFileSync(dbSqlPath, 'utf8').replace(/^\uFEFF/, '');
        
        // Remove the top part (DROP/CREATE/USE master) to avoid errors
        // We find the first "CREATE TABLE" and start from there (minus some lines for safety if checking existence)
        // Or simpler: remove the specific CREATE DATABASE blocks. 
        // Best approach: remove everything before Start of Schema
        const schemaStartIndex = dbContent.indexOf('CREATE TABLE roles');
        if (schemaStartIndex > 0) {
             dbContent = dbContent.substring(schemaStartIndex);
             console.log('Sanitized db.sql: Removed DB creation header.');
        }

        const dbBatches = parseSqlFile(dbContent);
        for (const batch of dbBatches) {
            await executeBatch(pool, batch);
        }

        // clean_for_seed.sql
        console.log('Running clean_for_seed.sql...');
        const cleanSqlPath = path.join(__dirname, '../../database/clean_for_seed.sql');
        await runScript(pool, cleanSqlPath);

        // insert_enhanced_locations.sql
        console.log('Running insert_enhanced_locations.sql...');
        const locSqlPath = path.join(__dirname, '../../database/insert_enhanced_locations.sql');
        await runScript(pool, locSqlPath);
        
        // insert_missing_users.sql
        console.log('Running insert_missing_users.sql...');
        const missingUsersPath = path.join(__dirname, '../../database/insert_missing_users.sql');
        await runScript(pool, missingUsersPath);
        
        // data.sql
        console.log('Running data.sql...');
        const dataSqlPath = path.join(__dirname, '../../database/data.sql');
        await runScript(pool, dataSqlPath);

        // convert_codes_to_names.sql
        console.log('Running convert_codes_to_names.sql...');
        const convertSqlPath = path.join(__dirname, '../../database/convert_codes_to_names.sql');
        await runScript(pool, convertSqlPath);

        console.log('\n\nAll scripts executed successfully! Database is ready with Vietnamese collation.');
    } catch (err) {
        console.error('Failed:', err);
    } finally {
        if (pool) {
            await pool.close();
        }
    }
}

main();
