require('dotenv').config();
const { connectDB, getPool, closeDB, sql } = require('../src/config/database');
const { v4: uuidv4 } = require('uuid');

// Random helper
const random = (min, max) => Math.random() * (max - min) + min;
const randomInt = (min, max) => Math.floor(random(min, max));

// Generate realistic water quality data
const generateQualityData = (sourceId, measuredAt) => {
    // Generate realistic ranges
    const ph = parseFloat(random(6.0, 9.0).toFixed(2));
    const turbidity = parseFloat(random(0.5, 10.0).toFixed(2));
    const cod = parseFloat(random(1.0, 15.0).toFixed(2));
    const bod = parseFloat(random(1.0, 10.0).toFixed(2));
    const dissolvedOxygen = parseFloat(random(4.0, 9.0).toFixed(2));
    
    // Determine rating based on simple rules
    let overallRating = 'safe';
    let exceededParams = [];
    
    if (ph < 6.5 || ph > 8.5) {
        overallRating = 'warning';
        exceededParams.push('pH');
    }
    if (turbidity > 5) {
        if (overallRating === 'safe') overallRating = 'warning';
        exceededParams.push('Turbidity');
    }
    if (cod > 10) {
        overallRating = 'danger';
        exceededParams.push('COD');
    }
    
    return {
        id: uuidv4(),
        waterSourceId: sourceId,
        measuredAt: measuredAt,
        ph,
        turbidity,
        cod,
        bod,
        dissolvedOxygen,
        coliform: randomInt(0, 100),
        asen: parseFloat(random(0, 0.05).toFixed(4)),
        lead: parseFloat(random(0, 0.05).toFixed(4)),
        temperature: parseFloat(random(20, 32).toFixed(2)),
        overallRating,
        exceededParameters: exceededParams.join(', ') || null,
        notes: 'Generated details for history visualization'
    };
};

const seedQualityHistory = async () => {
    try {
        console.log('Connecting to database...');
        await connectDB();
        const pool = getPool();
        console.log('Connected.');

        // 1. Get all water sources AND a user
        const sourcesResult = await pool.request().query('SELECT id, name FROM water_sources');
        const sources = sourcesResult.recordset;

        const userResult = await pool.request().query(`
            SELECT TOP 1 u.id 
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE r.name IN ('admin', 'agency')
        `);
        const userId = userResult.recordset[0]?.id;

        if (!userId) {
            console.error('No suitable user found for measured_by field. Creating dummy user or aborting.');
             // Fallback or abort. For now assuming seeded users exist.
             console.log('Aborting seed due to missing user.');
             return;
        }

        console.log(`Found ${sources.length} water sources. Using user ${userId} for history.`);

        // 2. Loop through each source and generate data
        for (const source of sources) {
            console.log(`Generating data for ${source.name}...`);
            
            // Generate data for the last 30 days, one record every ~4-12 hours
            let currentDate = new Date();
            const endDate = new Date();
            endDate.setDate(endDate.getDate() - 30); // Go back 30 days

            let records = [];

            while (currentDate > endDate) {
                const record = generateQualityData(source.id, new Date(currentDate));
                records.push(record);
                
                // Go back random hours (denser data)
                currentDate.setHours(currentDate.getHours() - randomInt(2, 6));
            }

            console.log(`  > Prepared ${records.length} records. Inserting...`);

            // Batch insert (or loop insert if simpler)
            // Using loop for simplicity with current setup
            for (const record of records) {
                try {
                    await pool.request()
                        .input('id', sql.VarChar(36), record.id)
                        .input('waterSourceId', sql.VarChar(36), record.waterSourceId)
                        .input('measuredAt', sql.DateTime, record.measuredAt)
                        .input('measuredBy', sql.VarChar(36), userId)
                        .input('ph', sql.Decimal(4, 2), record.ph)
                        .input('turbidity', sql.Decimal(8, 2), record.turbidity)
                        .input('cod', sql.Decimal(8, 2), record.cod)
                        .input('bod', sql.Decimal(8, 2), record.bod)
                        .input('coliform', sql.Int, record.coliform)
                        .input('asen', sql.Decimal(8, 4), record.asen)
                        .input('lead', sql.Decimal(8, 4), record.lead)
                        .input('dissolvedOxygen', sql.Decimal(8, 2), record.dissolvedOxygen)
                        .input('temperature', sql.Decimal(5, 2), record.temperature)
                        .input('overallRating', sql.VarChar(20), record.overallRating)
                        .input('exceededParameters', sql.VarChar(500), record.exceededParameters)
                        .input('notes', sql.NVarChar(sql.MAX), record.notes)
                        .query(`
                            INSERT INTO water_quality (
                                id, water_source_id, measured_at, measured_by, ph, turbidity, cod, bod,
                                coliform, asen, lead, dissolved_oxygen, temperature, overall_rating,
                                exceeded_parameters, notes
                            )
                            VALUES (
                                @id, @waterSourceId, @measuredAt, @measuredBy, @ph, @turbidity, @cod, @bod,
                                @coliform, @asen, @lead, @dissolvedOxygen, @temperature, @overallRating,
                                @exceededParameters, @notes
                            )
                        `);
                } catch (insertErr) {
                    console.error(`Failed to insert record for ${source.name}:`, insertErr.message);
                }
            }
            
            // 3. Update Latest Quality for the source (using the most recent record, which is the first generated one)
            if (records.length > 0) {
                const latest = records[0]; // First one generated was 'now'
                await pool.request()
                    .input('id', sql.VarChar(36), source.id)
                    .input('rating', sql.VarChar(20), latest.overallRating)
                    .query(`
                        UPDATE water_sources 
                        SET latest_quality_rating = @rating
                        WHERE id = @id
                    `);
            }
        }

        console.log('Seeding completed successfully!');

    } catch (err) {
        console.error('Seeding failed:', err);
    } finally {
        await closeDB();
    }
};

seedQualityHistory();
