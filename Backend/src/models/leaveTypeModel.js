const db = require('../config/db');

const LeaveTypeModel = {
  /**
   * Lists all configured leave types.
   */
  async findAll() {
    const { rows } = await db.query(
      `SELECT leave_type_id, type_name, default_days, description
       FROM leave_type
       ORDER BY leave_type_id ASC`
    );
    return rows;
  },

  /**
   * Finds a leave type by ID.
   */
  async findById(leaveTypeId) {
    const { rows } = await db.query(
      `SELECT leave_type_id, type_name, default_days, description
       FROM leave_type
       WHERE leave_type_id = $1`,
      [leaveTypeId]
    );
    return rows[0] || null;
  },

  /**
   * Creates a new leave type and provisions balances for active employees in the current year.
   */
  async create({ type_name, default_days, description = null }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const { rows } = await client.query(
        `INSERT INTO leave_type (type_name, default_days, description)
         VALUES ($1, $2, $3)
         RETURNING leave_type_id, type_name, default_days, description`,
        [type_name, default_days, description]
      );

      const leaveType = rows[0];
      const currentYear = new Date().getFullYear();

      await client.query(
        `INSERT INTO leave_balance (employee_id, leave_type_id, year, total_days, used_days, remaining_days)
         SELECT employee_id, $1, $2, $3, 0, $3
         FROM employee
         WHERE status = 'Active'
         ON CONFLICT (employee_id, leave_type_id, year) DO NOTHING`,
        [leaveType.leave_type_id, currentYear, leaveType.default_days]
      );

      await client.query('COMMIT');
      return leaveType;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Updates an existing leave type.
   */
  async updateById(leaveTypeId, { type_name, default_days, description }) {
    const { rows } = await db.query(
      `UPDATE leave_type
       SET type_name = COALESCE($1, type_name),
           default_days = COALESCE($2, default_days),
           description = COALESCE($3, description)
       WHERE leave_type_id = $4
       RETURNING leave_type_id, type_name, default_days, description`,
      [type_name ?? null, default_days ?? null, description ?? null, leaveTypeId]
    );
    return rows[0] || null;
  },

  /**
   * Deletes a leave type only when it has no request history.
   * Related balance rows are removed by the database's ON DELETE CASCADE rule.
   */
  async deleteById(leaveTypeId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const typeResult = await client.query(
        'SELECT leave_type_id FROM leave_type WHERE leave_type_id = $1 FOR UPDATE',
        [leaveTypeId]
      );
      if (!typeResult.rows[0]) {
        await client.query('ROLLBACK');
        return { found: false, inUse: false };
      }

      const requestResult = await client.query(
        'SELECT 1 FROM leave_request WHERE leave_type_id = $1 LIMIT 1',
        [leaveTypeId]
      );
      if (requestResult.rows.length) {
        await client.query('ROLLBACK');
        return { found: true, inUse: true };
      }

      await client.query('DELETE FROM leave_type WHERE leave_type_id = $1', [leaveTypeId]);
      await client.query('COMMIT');
      return { found: true, inUse: false };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = LeaveTypeModel;
