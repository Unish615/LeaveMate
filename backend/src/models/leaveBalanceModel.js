const db = require('../config/db');

const LeaveBalanceModel = {
  /**
   * Retrieves leave balances for an employee in a given year joined with leave type metadata.
   */
  async findByEmployeeAndYear(employeeId, year = new Date().getFullYear()) {
    const { rows } = await db.query(
      `SELECT lb.balance_id,
              lb.employee_id,
              lb.leave_type_id,
              lt.type_name,
              lt.description,
              lb.year,
              lb.total_days,
              lb.used_days,
              lb.remaining_days
       FROM leave_balance lb
       JOIN leave_type lt ON lb.leave_type_id = lt.leave_type_id
       WHERE lb.employee_id = $1 AND lb.year = $2
       ORDER BY lt.leave_type_id ASC`,
      [employeeId, year]
    );
    return rows;
  },

  /**
   * Retrieves a specific balance record for validation before applying or approving leave.
   */
  async findOne(employeeId, leaveTypeId, year) {
    const { rows } = await db.query(
      `SELECT balance_id, employee_id, leave_type_id, year, total_days, used_days, remaining_days
       FROM leave_balance
       WHERE employee_id = $1 AND leave_type_id = $2 AND year = $3`,
      [employeeId, leaveTypeId, year]
    );
    return rows[0] || null;
  },
};

module.exports = LeaveBalanceModel;
