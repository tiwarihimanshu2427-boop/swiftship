
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function createSchema() {
  try {
    await pool.query("CREATE SCHEMA IF NOT EXISTS swiftship;");
    console.log("SwiftShip schema created successfully!");
  } catch (error) {
    console.error("Schema creation failed:", error.message);
  } finally {
    await pool.end();
  }
}

createSchema();
