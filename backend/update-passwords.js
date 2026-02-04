/**
 * Script to update passwords in database
 * Run: node update-passwords.js
 */

require("dotenv").config();
const bcrypt = require("bcryptjs");
const sql = require("mssql");

const config = {
  server: process.env.DB_SERVER || "localhost",
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME || "WaterQualityDB",
  user: process.env.DB_USER || "sa",
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === "true",
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === "true",
  },
};

const users = [
  { username: "admin", password: "Admin@123" },
  { username: "agency_hcm", password: "Agency@123" },
  { username: "agency_hn", password: "Agency@123" },
  { username: "user1", password: "User@123" },
  { username: "user2", password: "User@123" },
  { username: "user3", password: "User@123" },
];

async function updatePasswords() {
  let pool;
  
  try {
    console.log("🔐 Connecting to database...");
    pool = await sql.connect(config);
    console.log("✓ Connected to database\n");

    console.log("Updating passwords...\n");

    for (const user of users) {
      // Generate bcrypt hash
      const hash = await bcrypt.hash(user.password, 10);
      
      // Update in database
      await pool
        .request()
        .input("username", sql.VarChar(50), user.username)
        .input("passwordHash", sql.VarChar(255), hash)
        .query("UPDATE users SET password_hash = @passwordHash WHERE username = @username");

      console.log(`✓ Updated password for: ${user.username}`);
    }

    console.log("\n================================================================================");
    console.log("                    PASSWORDS UPDATED SUCCESSFULLY!");
    console.log("================================================================================\n");
    console.log("Test accounts:\n");
    console.log("ADMIN:");
    console.log("  Username: admin");
    console.log("  Password: Admin@123\n");
    console.log("AGENCY:");
    console.log("  Username: agency_hcm | Password: Agency@123");
    console.log("  Username: agency_hn  | Password: Agency@123\n");
    console.log("USER:");
    console.log("  Username: user1 | Password: User@123");
    console.log("  Username: user2 | Password: User@123");
    console.log("  Username: user3 | Password: User@123\n");
    console.log("================================================================================");

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  } finally {
    if (pool) {
      await pool.close();
    }
  }
}

updatePasswords();
