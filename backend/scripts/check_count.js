const { connectDB, getPool, closeDB } = require('../src/config/database');

const check = async () => {
  try {
    await connectDB();
    const pool = getPool();
    
    const totalResult = await pool.request().query("SELECT COUNT(*) as count FROM administrative_divisions");
    console.log('Total Records:', totalResult.recordset[0].count);
    
    const provinceResult = await pool.request().query("SELECT COUNT(*) as count FROM administrative_divisions WHERE level = 'province'");
    console.log('Provinces:', provinceResult.recordset[0].count);
    
    const districtResult = await pool.request().query("SELECT COUNT(*) as count FROM administrative_divisions WHERE level = 'district'");
    console.log('Districts:', districtResult.recordset[0].count);
    
    const wardResult = await pool.request().query("SELECT COUNT(*) as count FROM administrative_divisions WHERE level = 'ward'");
    console.log('Wards:', wardResult.recordset[0].count);
    
    // List 5 provinces
    const provinces = await pool.request().query("SELECT TOP 5 id, name, code FROM administrative_divisions WHERE level = 'province' ORDER BY name");
    console.log('\nSample provinces:');
    provinces.recordset.forEach(p => console.log(`  - ${p.name} (${p.code})`));
    
  } catch (err) {
    console.error('Check failed:', err);
  } finally {
    await closeDB();
  }
};

check();
