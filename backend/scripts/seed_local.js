
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');
const fs = require('fs');
const path = require('path');

const seedLocal = async () => {
    let pool;
    try {
        console.log('Connecting to database...');
        pool = await connectDB();
        
        const countResult = await pool.request().query("SELECT COUNT(*) as count FROM administrative_divisions");
        const count = countResult.recordset[0].count;
        console.log(`Current record count: ${count}`);

        // Always clear
        console.log('Clearing old data...');
        await pool.request().query("DELETE FROM administrative_divisions");
        
        console.log('Reading locations_manual.json...');
        const dataPath = path.join(__dirname, '..', 'locations_full.json');
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const data = JSON.parse(rawData);
        
        console.log(`Read ${data.length} provinces. Starting import...`);

        let totalProvinces = 0;
        let totalDistricts = 0;
        let totalWards = 0;

        for (const province of data) {
            const pId = String(province.code);
            
            try {
                // Insert Province
                await pool.request()
                    .input('id', sql.VarChar(36), pId)
                    .input('name', sql.NVarChar(255), province.name)
                    .input('code', sql.VarChar(20), pId)
                    .input('level', sql.VarChar(20), 'province')
                    .query(`
                        INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at)
                        VALUES (@id, @name, @code, @level, NULL, GETDATE())
                    `);
                totalProvinces++;

                if (province.districts) {
                    for (const district of province.districts) {
                        const dId = String(district.code);
                        
                        // Insert District
                        await pool.request()
                            .input('id', sql.VarChar(36), dId)
                            .input('name', sql.NVarChar(255), district.name)
                            .input('code', sql.VarChar(20), dId)
                            .input('level', sql.VarChar(20), 'district')
                            .input('parent_id', sql.VarChar(36), pId)
                            .query(`
                                INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at)
                                VALUES (@id, @name, @code, @level, @parent_id, GETDATE())
                            `);
                        totalDistricts++;

                        if (district.wards) {
                             const BATCH_SIZE = 50;
                             for (let i = 0; i < district.wards.length; i += BATCH_SIZE) {
                                const chunk = district.wards.slice(i, i + BATCH_SIZE);
                                await Promise.all(chunk.map(ward => {
                                    const wId = String(ward.code);
                                    return pool.request()
                                        .input('id', sql.VarChar(36), wId)
                                        .input('name', sql.NVarChar(255), ward.name)
                                        .input('code', sql.VarChar(20), wId)
                                        .input('level', sql.VarChar(20), 'ward')
                                        .input('parent_id', sql.VarChar(36), dId)
                                        .query(`
                                            INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at)
                                            VALUES (@id, @name, @code, @level, @parent_id, GETDATE())
                                        `);
                                }));
                                totalWards += chunk.length;
                            }
                        }
                    }
                }
            } catch (err) {
                console.error(`\nFailed to insert province ${province.name}:`, err.message);
            }
        }

        console.log('\nImport completed successfully!');
        console.log(`Provinces: ${totalProvinces}`);
        console.log(`Districts: ${totalDistricts}`);
        console.log(`Wards: ${totalWards}`);

    } catch (err) {
        console.error('\nSeeding failed:', err);
    } finally {
        await closeDB();
    }
};

seedLocal();
