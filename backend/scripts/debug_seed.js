require('dotenv').config();
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');
const { v4: uuidv4 } = require('uuid');

const debugSeed = async () => {
    try {
        console.log('Connecting...');
        await connectDB();
        const pool = getPool();
        
        // Get a source ID
        const sourceRes = await pool.request().query('SELECT TOP 1 id FROM water_sources');
        const sourceId = sourceRes.recordset[0].id;
        
        // Get a user ID
        const userRes = await pool.request().query("SELECT TOP 1 id FROM users WHERE role = 'admin'");
        const userId = userRes.recordset[0].id;

        console.log(`Using Source: ${sourceId}, User: ${userId}`);

        const id = uuidv4();
        const now = new Date();

        console.log('Attempting minimal insert...');
        
        // Step 1: Minimal with measured_by
        try {
            const id1 = uuidv4();
            await pool.request()
                .input('id', sql.VarChar(36), id1)
                .input('waterSourceId', sql.VarChar(36), sourceId)
                .input('measuredAt', sql.DateTime, now)
                .input('measuredBy', sql.VarChar(36), userId)
                .query("INSERT INTO water_quality (id, water_source_id, measured_at, measured_by) VALUES (@id, @waterSourceId, @measuredAt, @measuredBy)");
            console.log('Step 1 (Core + measured_by) SUCCESS');
        } catch (e) {
            console.error('Step 1 FAILED:', e.message);
        }

        // Step 2: Add ratings
        try {
            const id2 = uuidv4();
            await pool.request()
                .input('id', sql.VarChar(36), id2)
                .input('waterSourceId', sql.VarChar(36), sourceId)
                .input('measuredAt', sql.DateTime, new Date())
                .input('measuredBy', sql.VarChar(36), userId)
                .input('overallRating', sql.VarChar(20), 'safe')
                .input('notes', sql.NVarChar(sql.MAX), 'test')
                .query("INSERT INTO water_quality (id, water_source_id, measured_at, measured_by, overall_rating, notes) VALUES (@id, @waterSourceId, @measuredAt, @measuredBy, @overallRating, @notes)");
            console.log('Step 2 (Ratings + Notes) SUCCESS');
        } catch (e) {
            console.error('Step 2 FAILED:', e.message);
        }

        // Step 3: Add parameters (subset)
        try {
            const id3 = uuidv4();
            await pool.request()
                .input('id', sql.VarChar(36), id3)
                .input('waterSourceId', sql.VarChar(36), sourceId)
                .input('measuredAt', sql.DateTime, new Date())
                .input('measuredBy', sql.VarChar(36), userId)
                .input('ph', sql.Decimal(4, 2), 7.0)
                .input('turbidity', sql.Decimal(8, 2), 5.0)
                .query("INSERT INTO water_quality (id, water_source_id, measured_at, measured_by, ph, turbidity) VALUES (@id, @waterSourceId, @measuredAt, @measuredBy, @ph, @turbidity)");
            console.log('Step 3 (pH + Turbidity) SUCCESS');
        } catch (e) {
            console.error('Step 3 FAILED:', e.message);
        }

        // Step 4: Add remaining parameters
        try {
            const id4 = uuidv4();
            await pool.request()
                .input('id', sql.VarChar(36), id4)
                .input('waterSourceId', sql.VarChar(36), sourceId)
                .input('measuredAt', sql.DateTime, new Date())
                .input('measuredBy', sql.VarChar(36), userId)
                .input('cod', sql.Decimal(8, 2), 5.0)
                .input('bod', sql.Decimal(8, 2), 5.0)
                .input('coliform', sql.Int, 10)
                .input('asen', sql.Decimal(8, 4), 0.01)
                .input('lead', sql.Decimal(8, 4), 0.01)
                .input('dissolvedOxygen', sql.Decimal(8, 2), 6.5)
                .input('temperature', sql.Decimal(5, 2), 25.0)
                .input('exceededParameters', sql.VarChar(500), 'None')
                .query(`
                    INSERT INTO water_quality (
                        id, water_source_id, measured_at, measured_by, 
                        cod, bod, coliform, asen, lead, dissolved_oxygen, temperature, exceeded_parameters
                    ) VALUES (
                        @id, @waterSourceId, @measuredAt, @measuredBy, 
                        @cod, @bod, @coliform, @asen, @lead, @dissolvedOxygen, @temperature, @exceededParameters
                    )
                `);
            console.log('Step 4 (Remaining Params) SUCCESS');
        } catch (e) {
            console.error('Step 4 FAILED:', e.message);
        }

    } catch (err) {
        console.error('Debug failed:', err);
    } finally {
        await closeDB();
    }
};

debugSeed();
