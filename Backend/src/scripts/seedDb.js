const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { SEED_PASSWORD, LEAVE_TYPES, EMPLOYEES, LEAVE_REQUESTS } = require('../data/seedData');

/**
 * Idempotently seeds LeaveMate tables with bcrypt-hashed passwords and sample data.
 */
async function seedDb() {
  const client = await pool.connect();
  const targetYear = 2026;

  try {
    await client.query('BEGIN');

    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);

    // 1. Seed leave types
    const leaveTypeIds = {};
    for (const lt of LEAVE_TYPES) {
      const res = await client.query(
        `INSERT INTO leave_type (type_name, default_days, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (type_name)
         DO UPDATE SET default_days = EXCLUDED.default_days, description = EXCLUDED.description
         RETURNING leave_type_id, type_name, default_days`,
        [lt.type_name, lt.default_days, lt.description]
      );
      leaveTypeIds[res.rows[0].type_name] = res.rows[0];
    }

    // 2. Seed employees first without manager_id, then link manager_id
    const employeeIds = {};
    for (const emp of EMPLOYEES) {
      const res = await client.query(
        `INSERT INTO employee (full_name, email, password, role, department, join_date, status)
         VALUES ($1, LOWER($2), $3, $4, $5, $6, $7)
         ON CONFLICT (email)
         DO UPDATE SET full_name = EXCLUDED.full_name,
                       password = EXCLUDED.password,
                       role = EXCLUDED.role,
                       department = EXCLUDED.department,
                       status = EXCLUDED.status
         RETURNING employee_id, email`,
        [emp.full_name, emp.email, hashedPassword, emp.role, emp.department, emp.join_date, emp.status]
      );
      employeeIds[emp.email.toLowerCase()] = res.rows[0].employee_id;
    }

    for (const emp of EMPLOYEES) {
      if (emp.manager_email) {
        await client.query(
          `UPDATE employee SET manager_id = $1 WHERE email = LOWER($2)`,
          [employeeIds[emp.manager_email.toLowerCase()], emp.email]
        );
      }
    }

    // 3. Ensure leave balances exist for all employees & leave types for targetYear
    for (const emp of EMPLOYEES) {
      const empId = employeeIds[emp.email.toLowerCase()];
      for (const lt of LEAVE_TYPES) {
        const ltId = leaveTypeIds[lt.type_name].leave_type_id;
        await client.query(
          `INSERT INTO leave_balance (employee_id, leave_type_id, year, total_days, used_days, remaining_days)
           VALUES ($1, $2, $3, $4, 0, $4)
           ON CONFLICT (employee_id, leave_type_id, year) DO NOTHING`,
          [empId, ltId, targetYear, lt.default_days]
        );
      }
    }

    // 4. Seed sample leave requests if table is empty
    const existingReqCount = await client.query('SELECT COUNT(*)::int AS count FROM leave_request');
    if (existingReqCount.rows[0].count === 0) {
      for (const req of LEAVE_REQUESTS) {
        const empId = employeeIds[req.employee_email.toLowerCase()];
        const ltId = leaveTypeIds[req.leave_type].leave_type_id;
        const reviewerId = req.reviewed_by_email ? employeeIds[req.reviewed_by_email.toLowerCase()] : null;

        const inserted = await client.query(
          `INSERT INTO leave_request
           (employee_id, leave_type_id, reviewed_by, start_date, end_date, total_days, reason, status, applied_on, reviewed_on)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           RETURNING request_id`,
          [
            empId,
            ltId,
            reviewerId,
            req.start_date,
            req.end_date,
            req.total_days,
            req.reason,
            req.status,
            req.applied_on,
            req.reviewed_on,
          ]
        );

        if (req.status === 'Approved') {
          await client.query(
            `UPDATE leave_balance
             SET used_days = used_days + $1,
                 remaining_days = GREATEST(total_days - (used_days + $1), 0)
             WHERE employee_id = $2 AND leave_type_id = $3 AND year = $4`,
            [req.total_days, empId, ltId, targetYear]
          );
          await client.query(
            `INSERT INTO notification (employee_id, request_id, message, is_read)
             VALUES ($1, $2, $3, FALSE)`,
            [empId, inserted.rows[0].request_id, `Your ${req.leave_type} leave request (${req.start_date} to ${req.end_date}) was Approved.`]
          );
        } else if (req.status === 'Rejected') {
          await client.query(
            `INSERT INTO notification (employee_id, request_id, message, is_read)
             VALUES ($1, $2, $3, FALSE)`,
            [empId, inserted.rows[0].request_id, `Your ${req.leave_type} leave request (${req.start_date} to ${req.end_date}) was Rejected.`]
          );
        }
      }
    }

    await client.query('COMMIT');
    console.log('Seed completed! Demo password for all accounts:', SEED_PASSWORD);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDb();
