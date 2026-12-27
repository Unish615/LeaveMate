const db = require('../config/db');

const REQUEST_SELECT = `
  SELECT lr.request_id,
         lr.employee_id,
         e.full_name AS employee_name,
         e.email AS employee_email,
         e.department,
         lr.leave_type_id,
         lt.type_name AS leave_type,
         lr.reviewed_by,
         r.full_name AS reviewer_name,
         TO_CHAR(lr.start_date, 'YYYY-MM-DD') AS start_date,
         TO_CHAR(lr.end_date, 'YYYY-MM-DD') AS end_date,
         lr.total_days,
         lr.reason,
         lr.status,
         lr.document_filename,
         lr.document_original_name,
         lr.document_mime_type,
         lr.document_size_bytes,
         lr.applied_on,
         lr.reviewed_on
  FROM leave_request lr
  JOIN employee e ON lr.employee_id = e.employee_id
  JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
  LEFT JOIN employee r ON lr.reviewed_by = r.employee_id
`;

const LeaveRequestModel = {
  /**
   * Submits a new leave request for an employee.
   */
  async create({ employee_id, leave_type_id, start_date, end_date, total_days, reason, document }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `INSERT INTO leave_request
           (employee_id, leave_type_id, start_date, end_date, total_days, reason, status,
            document_filename, document_original_name, document_mime_type, document_size_bytes)
         VALUES ($1, $2, $3, $4, $5, $6, 'Pending', $7, $8, $9, $10)
         RETURNING request_id`,
        [employee_id, leave_type_id, start_date, end_date, total_days, reason,
          document?.filename ?? null, document?.originalname ?? null,
          document?.mimetype ?? null, document?.size ?? null]
      );
      const created = await client.query(`${REQUEST_SELECT} WHERE lr.request_id = $1`, [rows[0].request_id]);
      await client.query('COMMIT');
      return created.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Finds a leave request by ID with employee & leave type details.
   */
  async findById(requestId) {
    const { rows } = await db.query(`${REQUEST_SELECT} WHERE lr.request_id = $1`, [requestId]);
    return rows[0] || null;
  },

  /**
   * Lists leave requests submitted by a specific employee.
   */
  async findByEmployee(employeeId) {
    const { rows } = await db.query(
      `${REQUEST_SELECT}
       WHERE lr.employee_id = $1
       ORDER BY lr.applied_on DESC, lr.request_id DESC`,
      [employeeId]
    );
    return rows;
  },

  /**
   * Lists team leave requests for a Manager (or all if HR).
   */
  async findForManager(managerId, status = null) {
    const params = [managerId];
    const statusFilter = status ? 'AND lr.status = $2' : '';
    if (status) {
      params.push(status);
    }

    const { rows } = await db.query(
      `${REQUEST_SELECT}
       WHERE e.manager_id = $1 ${statusFilter}
       ORDER BY lr.applied_on DESC, lr.request_id DESC`,
      params
    );
    return rows;
  },

  /**
   * Lists all leave requests across the company (HR view) with optional status filter.
   */
  async findAll({ status } = {}) {
    const params = [];
    const whereClause = status ? 'WHERE lr.status = $1' : '';
    if (status) {
      params.push(status);
    }

    const { rows } = await db.query(
      `${REQUEST_SELECT}
       ${whereClause}
       ORDER BY lr.applied_on DESC, lr.request_id DESC`,
      params
    );
    return rows;
  },

  /** Updates an employee's own pending request while holding a row lock. */
  async updatePending({ requestId, employeeId, leave_type_id, start_date, end_date, total_days, reason, document }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `SELECT request_id, status, document_filename
         FROM leave_request
         WHERE request_id = $1 AND employee_id = $2
         FOR UPDATE`,
        [requestId, employeeId]
      );
      const current = rows[0];
      if (!current) {
        await client.query('ROLLBACK');
        return { found: false };
      }
      if (current.status !== 'Pending') {
        await client.query('ROLLBACK');
        return { found: true, pending: false };
      }
      await client.query(
        `UPDATE leave_request
         SET leave_type_id = $1, start_date = $2, end_date = $3,
             total_days = $4, reason = $5,
             document_filename = COALESCE($6, document_filename),
             document_original_name = COALESCE($7, document_original_name),
             document_mime_type = COALESCE($8, document_mime_type),
             document_size_bytes = COALESCE($9, document_size_bytes)
         WHERE request_id = $10`,
        [leave_type_id, start_date, end_date, total_days, reason,
          document?.filename ?? null, document?.originalname ?? null,
          document?.mimetype ?? null, document?.size ?? null, requestId]
      );
      const updated = await client.query(`${REQUEST_SELECT} WHERE lr.request_id = $1`, [requestId]);
      await client.query('COMMIT');
      return { found: true, pending: true, request: updated.rows[0], oldDocument: document ? current.document_filename : null };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /** Cancels an employee's own pending request. */
  async cancelPending(requestId, employeeId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `SELECT request_id, status, document_filename
         FROM leave_request
         WHERE request_id = $1 AND employee_id = $2
         FOR UPDATE`,
        [requestId, employeeId]
      );
      const current = rows[0];
      if (!current) {
        await client.query('ROLLBACK');
        return { found: false };
      }
      if (current.status !== 'Pending') {
        await client.query('ROLLBACK');
        return { found: true, pending: false };
      }
      await client.query(
        `UPDATE leave_request SET status = 'Cancelled', reviewed_on = CURRENT_TIMESTAMP
         WHERE request_id = $1`,
        [requestId]
      );
      const updated = await client.query(`${REQUEST_SELECT} WHERE lr.request_id = $1`, [requestId]);
      await client.query('COMMIT');
      return { found: true, pending: true, oldDocument: current.document_filename, request: updated.rows[0] };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Approves or rejects a pending leave request atomically, updates leave_balance on approval,
   * and creates an in-app notification for the employee.
   */
  async reviewRequest({ requestId, reviewerId, decision }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const lockRes = await client.query(
        `SELECT lr.*, lt.type_name, e.manager_id,
                EXTRACT(YEAR FROM lr.start_date)::int AS leave_year
         FROM leave_request lr
         JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
         JOIN employee e ON lr.employee_id = e.employee_id
         WHERE lr.request_id = $1
         FOR UPDATE OF lr`,
        [requestId]
      );

      const request = lockRes.rows[0];
      if (!request) {
        const err = new Error('Leave request not found.');
        err.statusCode = 404;
        throw err;
      }

      if (request.status !== 'Pending') {
        const err = new Error(`Leave request has already been ${request.status.toLowerCase()}.`);
        err.statusCode = 400;
        throw err;
      }

      if (decision === 'Approved') {
        const balRes = await client.query(
          `SELECT balance_id, remaining_days
           FROM leave_balance
           WHERE employee_id = $1 AND leave_type_id = $2 AND year = $3
           FOR UPDATE`,
          [request.employee_id, request.leave_type_id, request.leave_year]
        );

        const balance = balRes.rows[0];
        if (!balance || balance.remaining_days < request.total_days) {
          const err = new Error('Insufficient leave balance to approve this request.');
          err.statusCode = 400;
          throw err;
        }

        await client.query(
          `UPDATE leave_balance
           SET used_days = used_days + $1,
               remaining_days = remaining_days - $1
           WHERE balance_id = $2`,
          [request.total_days, balance.balance_id]
        );
      }

      await client.query(
        `UPDATE leave_request
         SET status = $1,
             reviewed_by = $2,
             reviewed_on = CURRENT_TIMESTAMP
         WHERE request_id = $3`,
        [decision, reviewerId, requestId]
      );

      const startStr = request.start_date.toISOString().slice(0, 10);
      const endStr = request.end_date.toISOString().slice(0, 10);
      const message = `Your ${request.type_name} leave request (${startStr} to ${endStr}) was ${decision}.`;

      await client.query(
        `INSERT INTO notification (employee_id, request_id, message, is_read)
         VALUES ($1, $2, $3, FALSE)`,
        [request.employee_id, requestId, message]
      );

      await client.query('COMMIT');
      return this.findById(requestId);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = LeaveRequestModel;
