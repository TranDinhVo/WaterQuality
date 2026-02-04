/**
 * Fix Vietnamese encoding in database
 * Run this script to update province and district names to proper Vietnamese
 */

const sql = require('mssql');
const config = require('./src/config/config');

const provinceMapping = {
  '79': 'TP. Hồ Chí Minh',
  '01': 'Hà Nội',
  '1': 'Hà Nội',
  '48': 'Đà Nẵng',
  '92': 'Cần Thơ',
  '74': 'Bình Dương',
  '75': 'Đồng Nai',
  '31': 'Hải Phòng',
  '22': 'Quảng Ninh',
  '19': 'Thái Nguyên',
  '46': 'Thừa Thiên Huế',
  '56': 'Khánh Hòa',
  '27': 'Bắc Ninh'
};

const districtMapping = {
  // HCMC
  '760': 'Quận 1',
  '761': 'Quận 7',
  '762': 'Bình Thạnh',
  '764': 'Quận 6',
  '766': 'Quận 4',
  '768': 'Quận 2',
  '769': 'Quận 2',
  '783': 'Củ Chi',
  '784': 'Hóc Môn',
  '785': 'Nhà Bè',
  
  // Hanoi
  '001': 'Hoàn Kiếm',
  '1': 'Hoàn Kiếm',
  '002': 'Long Biên',
  '2': 'Long Biên',
  '003': 'Tây Hồ',
  '3': 'Tây Hồ',
  '005': 'Thanh Xuân',
  '5': 'Thanh Xuân',
  '006': 'Hai Bà Trưng',
  '6': 'Hai Bà Trưng',
  '007': 'Đống Đa',
  '7': 'Đống Đa',
  '008': 'Hoàng Mai',
  '8': 'Hoàng Mai',
  '009': 'Nam Từ Liêm',
  '9': 'Nam Từ Liêm',
  '017': 'Đông Anh',
  '275': 'Sơn Tây',
  '278': 'Mỹ Đức',
  
  // Others
  '490': 'Thành phố Đà Nẵng',
  '491': 'Sơn Trà',
  '492': 'Thanh Khê',
  '497': 'Hòa Vang',
  '916': 'Ninh Kiều',
  '918': 'Cờ Đỏ',
  '718': 'Thủ Dầu Một',
  '724': 'Dĩ An',
  '731': 'Biên Hòa',
  '740': 'Vĩnh Cửu',
  '303': 'Hồng Bàng',
  '227': 'Hạ Long',
  '164': 'Thái Nguyên',
  '474': 'Huế',
  '568': 'Nha Trang',
  '256': 'Từ Sơn'
};

async function fixEncoding() {
  console.log('🔧 Starting to fix Vietnamese encoding...\n');
  
  try {
    // Connect to database
    console.log('📡 Connecting to database...');
    const pool = await sql.connect(config.database);
    console.log('✅ Connected!\n');
    
    // Fix water_sources
    console.log('📍 Updating water_sources...');
    for (const [code, name] of Object.entries(provinceMapping)) {
      await pool.request()
        .query(`UPDATE water_sources SET province = N'${name}' WHERE province = '${code}'`);
    }
    
    for (const [code, name] of Object.entries(districtMapping)) {
      await pool.request()
        .query(`UPDATE water_sources SET district = N'${name}' WHERE district = '${code}'`);
    }
    console.log('✅ water_sources updated\n');
    
    // Fix reports
    console.log('📋 Updating reports...');
    for (const [code, name] of Object.entries(provinceMapping)) {
      await pool.request()
        .query(`UPDATE reports SET province = N'${name}' WHERE province = '${code}'`);
    }
    
    for (const [code, name] of Object.entries(districtMapping)) {
      await pool.request()
        .query(`UPDATE reports SET district = N'${name}' WHERE district = '${code}'`);
    }
    console.log('✅ reports updated\n');
    
    // Verify results
    console.log('🔍 Verifying results...');
    const result = await pool.request().query(`
      SELECT TOP 5 province, district 
      FROM reports 
      WHERE province IS NOT NULL
    `);
    
    console.log('\nSample data:');
    result.recordset.forEach(row => {
      console.log(`  ${row.province} - ${row.district}`);
    });
    
    console.log('\n✨ Encoding fix completed successfully!');
    console.log('🔄 Please reload your frontend to see the changes.\n');
    
    await pool.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing encoding:', error);
    process.exit(1);
  }
}

// Run the fix
fixEncoding();
