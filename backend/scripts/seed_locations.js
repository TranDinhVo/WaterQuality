require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');
const { v4: uuidv4 } = require('uuid');

const seedLocations = async () => {
    try {
        console.log('Connecting to database...');
        await connectDB();
        const pool = getPool();
        console.log('Connected.');

        // Verify if table is empty
        const countRes = await pool.request().query('SELECT COUNT(*) as count FROM administrative_divisions');
        const count = countRes.recordset[0].count;
        console.log(`Current administrative_divisions count: ${count}`);

        if (count > 0) {
            console.log('Table not empty. Cleaning up existing data to ensure fresh seed...');
            await pool.request().query('DELETE FROM administrative_divisions');
            console.log('Cleaned up existing administrative_divisions.');
        }

        const locationsPath = path.join(__dirname, '../locations.json');
        const locationsData = JSON.parse(fs.readFileSync(locationsPath, 'utf8'));

        console.log(`Loaded ${locationsData.length} provinces from file.`);

        const BATCH_SIZE = 50; 
        // Recursive? No, hierarchical.
        
        let provinceCount = 0;
        let districtCount = 0;
        let wardCount = 0;

        for (const province of locationsData) {
            // Insert Province
            const provId = uuidv4();
            await pool.request()
                .input('id', sql.VarChar(36), provId)
                .input('name', sql.NVarChar(255), province.name)
                .input('code', sql.VarChar(20), `P_${province.code}`)
                .input('level', sql.VarChar(20), 'province')
                .query(`INSERT INTO administrative_divisions (id, name, code, level, created_at) VALUES (@id, @name, @code, @level, GETDATE())`);
            
            provinceCount++;
            
            if (province.districts) {
                for (const district of province.districts) {
                    const distId = uuidv4();
                    await pool.request()
                        .input('id', sql.VarChar(36), distId)
                        .input('name', sql.NVarChar(255), district.name)
                        .input('code', sql.VarChar(20), `D_${district.code}`)
                        .input('level', sql.VarChar(20), 'district')
                        .input('parentId', sql.VarChar(36), provId)
                        .query(`INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at) VALUES (@id, @name, @code, @level, @parentId, GETDATE())`);
                    
                    districtCount++;

                    if (district.wards) {
                        for (const ward of district.wards) {
                            const wardId = uuidv4();
                            // Batching wards might be faster but line-by-line is safer for now
                            await pool.request()
                                .input('id', sql.VarChar(36), wardId)
                                .input('name', sql.NVarChar(255), ward.name)
                                .input('code', sql.VarChar(20), `W_${ward.code}`)
                                .input('level', sql.VarChar(20), 'ward')
                                .input('parentId', sql.VarChar(36), distId)
                                .query(`INSERT INTO administrative_divisions (id, name, code, level, parent_id, created_at) VALUES (@id, @name, @code, @level, @parentId, GETDATE())`);
                            
                            wardCount++;
                        }
                    }
                }
            }
            console.log(`Imported ${province.name}: ${province.districts?.length || 0} districts.`);
        }

        console.log('Seeding completed!');
        console.log(`Provinces: ${provinceCount}`);
        console.log(`Districts: ${districtCount}`);
        console.log(`Wards: ${wardCount}`);

    } catch (err) {
        console.error('Seeding failed:', err);
    } finally {
        await closeDB();
    }
};

seedLocations();
