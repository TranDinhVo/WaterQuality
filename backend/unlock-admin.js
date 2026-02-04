const sql = require('mssql');

const dbConfig = {
  server: 'localhost',
  port: 1433,
  database: 'WaterQualityDB',
  user: 'sa',
  password: '123456',
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

async function unlockAdmin() {
  try {
    const pool = await sql.connect(dbConfig);
    console.log('Connected to SQL Server');
    
    const result = await pool.request().query(
      "UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE username = 'admin'"
    );
    
    console.log('Admin account unlocked successfully!');
    console.log('Rows affected:', result.rowsAffected[0]);
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

unlockAdmin();
