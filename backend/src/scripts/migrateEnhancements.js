const { pool } = require('../config/db');

/** Adds LeaveMate profile, department, holiday, and attachment fields safely. */
async function migrateEnhancements() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      ALTER TABLE employee
        ADD COLUMN IF NOT EXISTS profile_image_filename VARCHAR(255);

      ALTER TABLE leave_request
        DROP CONSTRAINT IF EXISTS leave_request_status_check;

      ALTER TABLE leave_request
        ADD CONSTRAINT leave_request_status_check
          CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Cancelled'));

      ALTER TABLE leave_request
        ADD COLUMN IF NOT EXISTS document_filename VARCHAR(255),
        ADD COLUMN IF NOT EXISTS document_original_name VARCHAR(255),
        ADD COLUMN IF NOT EXISTS document_mime_type VARCHAR(100),
        ADD COLUMN IF NOT EXISTS document_size_bytes INTEGER;

      CREATE TABLE IF NOT EXISTS department (
        department_id SERIAL PRIMARY KEY,
        department_name VARCHAR(50) NOT NULL UNIQUE,
        description VARCHAR(255),
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS holiday (
        holiday_id SERIAL PRIMARY KEY,
        holiday_name VARCHAR(100) NOT NULL,
        holiday_date DATE NOT NULL,
        description VARCHAR(255),
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (holiday_name, holiday_date)
      );

      INSERT INTO department (department_name)
      SELECT DISTINCT BTRIM(department)
      FROM employee
      WHERE department IS NOT NULL AND BTRIM(department) <> ''
      ON CONFLICT (department_name) DO NOTHING;
    `);
    await client.query('COMMIT');
    console.log('LeaveMate enhancement migration completed.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

migrateEnhancements()
  .catch((err) => {
    const code = err?.code ? ` (${err.code})` : '';
    const message = err?.message || String(err || 'Unknown database error.');
    console.error(`LeaveMate enhancement migration failed${code}: ${message}`);
    process.exitCode = 1;
  })
  .finally(async () => pool.end());
