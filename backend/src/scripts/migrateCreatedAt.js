const { pool } = require('../config/db');

async function migrateCreatedAt() {
  await pool.query(`
    ALTER TABLE employee
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  `);
  console.log('Employee created_at column is ready.');
}

migrateCreatedAt()
  .catch((err) => {
    console.error('Employee timestamp migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
