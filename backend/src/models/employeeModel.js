const db = require('../config/db');

const SAFE_EMPLOYEE_COLUMNS = `
  e.employee_id,
  e.full_name,
  e.email,
  e.role,
  e.department,
  e.join_date,
  e.created_at,
  e.status,
  e.manager_id,
  e.profile_image_filename,
  m.full_name AS manager_name
`;

const EmployeeModel = {
  /**
   * Finds an employee by email including hashed password for login verification.
   */
  async findByEmailForAuth(email) {
    const { rows } = await db.query(
      `SELECT employee_id, full_name, email, password, role, department, join_date, created_at, status, manager_id, profile_image_filename
       FROM employee
       WHERE LOWER(email) = LOWER($1)`,
      [email]
    );
    return rows[0] || null;
  },

  /**
   * Finds an employee by ID (password excluded).
   */
  async findById(employeeId) {
    const { rows } = await db.query(
      `SELECT ${SAFE_EMPLOYEE_COLUMNS}
       FROM employee e
       LEFT JOIN employee m ON e.manager_id = m.employee_id
       WHERE e.employee_id = $1`,
      [employeeId]
    );
    return rows[0] || null;
  },

  /**
   * Lists all employees with total approved leave days taken in the given year.
   */
  async findAll({ year = new Date().getFullYear(), status } = {}) {
    const params = [year];
    const whereClause = status ? 'WHERE e.status = $2' : '';
    if (status) {
      params.push(status);
    }

    const { rows } = await db.query(
      `SELECT ${SAFE_EMPLOYEE_COLUMNS},
              COALESCE(SUM(CASE
                WHEN lr.status = 'Approved' AND EXTRACT(YEAR FROM lr.start_date) = $1
                THEN lr.total_days ELSE 0
              END), 0)::int AS leaves_taken_year
       FROM employee e
       LEFT JOIN employee m ON e.manager_id = m.employee_id
       LEFT JOIN leave_request lr ON e.employee_id = lr.employee_id
       ${whereClause}
       GROUP BY e.employee_id, m.full_name
       ORDER BY e.employee_id ASC`,
      params
    );
    return rows;
  },

  /**
   * Creates a new employee and initializes leave balances for the current year.
   */
  async create({ full_name, email, passwordHash, role = 'Employee', department = 'General', join_date, manager_id = null }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const { rows } = await client.query(
        `INSERT INTO employee (full_name, email, password, role, department, join_date, status, manager_id)
         VALUES ($1, LOWER($2), $3, $4, $5, COALESCE($6, CURRENT_DATE), 'Active', $7)
         RETURNING employee_id, full_name, email, role, department, join_date, created_at, status, manager_id`,
        [full_name, email, passwordHash, role, department, join_date || null, manager_id]
      );

      const newEmployee = rows[0];
      const currentYear = new Date().getFullYear();

      await client.query(
        `INSERT INTO leave_balance (employee_id, leave_type_id, year, total_days, used_days, remaining_days)
         SELECT $1, leave_type_id, $2, default_days, 0, default_days
         FROM leave_type
         ON CONFLICT (employee_id, leave_type_id, year) DO NOTHING`,
        [newEmployee.employee_id, currentYear]
      );

      await client.query('COMMIT');
      return newEmployee;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Updates editable employee details (HR management).
   */
  async updateById(employeeId, fields) {
    const allowed = ['full_name', 'email', 'role', 'department', 'status', 'manager_id'];
    const updates = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        values.push(key === 'email' ? String(fields[key]).toLowerCase() : fields[key]);
        updates.push(`${key} = $${values.length}`);
      }
    }

    if (updates.length === 0) {
      return this.findById(employeeId);
    }

    values.push(employeeId);
    const { rows } = await db.query(
      `UPDATE employee
       SET ${updates.join(', ')}
       WHERE employee_id = $${values.length}
       RETURNING employee_id`,
      values
    );

    if (!rows[0]) {
      return null;
    }
    return this.findById(employeeId);
  },

  /**
   * Updates an employee's password hash.
   */
  async updatePassword(employeeId, passwordHash) {
    const { rowCount } = await db.query(
      `UPDATE employee SET password = $1 WHERE employee_id = $2`,
      [passwordHash, employeeId]
    );
    return rowCount > 0;
  },

  async updateProfilePhoto(employeeId, filename) {
    const { rows } = await db.query(
      `UPDATE employee SET profile_image_filename = $1
       WHERE employee_id = $2
       RETURNING employee_id, profile_image_filename`,
      [filename, employeeId]
    );
    return rows[0] || null;
  },

  async updateOwnProfile(employeeId, { full_name }) {
    const { rows } = await db.query(
      `UPDATE employee SET full_name = $1 WHERE employee_id = $2
       RETURNING employee_id`,
      [full_name, employeeId]
    );
    return rows[0] ? this.findById(employeeId) : null;
  },
};

module.exports = EmployeeModel;
