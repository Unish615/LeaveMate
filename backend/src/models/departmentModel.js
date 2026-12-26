const db = require('../config/db');

const DepartmentModel = {
  async findAll() {
    const { rows } = await db.query(
      `SELECT d.department_id, d.department_name, d.description, d.created_at,
              COUNT(e.employee_id)::int AS employee_count
       FROM department d
       LEFT JOIN employee e ON LOWER(BTRIM(e.department)) = LOWER(d.department_name)
       GROUP BY d.department_id
       ORDER BY d.department_name ASC`
    );
    return rows;
  },

  async create({ department_name, description = null }) {
    const { rows } = await db.query(
      `INSERT INTO department (department_name, description)
       VALUES ($1, $2)
       RETURNING department_id, department_name, description, created_at`,
      [department_name, description]
    );
    return rows[0];
  },

  async update(departmentId, { department_name, description }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query(
        'SELECT department_name FROM department WHERE department_id = $1 FOR UPDATE',
        [departmentId]
      );
      if (!current.rows[0]) {
        await client.query('ROLLBACK');
        return null;
      }
      const oldName = current.rows[0].department_name;
      const nextName = department_name ?? oldName;
      await client.query(
        `UPDATE employee SET department = $1
         WHERE LOWER(BTRIM(department)) = LOWER($2)`,
        [nextName, oldName]
      );
      const { rows } = await client.query(
        `UPDATE department
         SET department_name = $1,
             description = CASE WHEN $2::boolean THEN $3 ELSE description END
         WHERE department_id = $4
         RETURNING department_id, department_name, description, created_at`,
        [nextName, description !== undefined, description ?? null, departmentId]
      );
      await client.query('COMMIT');
      return rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async delete(departmentId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        'SELECT department_name FROM department WHERE department_id = $1 FOR UPDATE',
        [departmentId]
      );
      if (!rows[0]) {
        await client.query('ROLLBACK');
        return { found: false, inUse: false };
      }
      const used = await client.query(
        'SELECT 1 FROM employee WHERE LOWER(BTRIM(department)) = LOWER($1) LIMIT 1',
        [rows[0].department_name]
      );
      if (used.rows.length) {
        await client.query('ROLLBACK');
        return { found: true, inUse: true };
      }
      await client.query('DELETE FROM department WHERE department_id = $1', [departmentId]);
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

module.exports = DepartmentModel;
