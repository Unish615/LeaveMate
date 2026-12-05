const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

/**
 * Executes Backend/database.sql against the configured PostgreSQL database.
 */
async function initDb() {
  const sqlPath = path.resolve(__dirname, '../../database.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log('Running database.sql against PostgreSQL...');
  await pool.query(sql);
  console.log('Database tables and initial seed data created successfully.');
}

initDb()
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
