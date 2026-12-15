const bcrypt = require('bcryptjs');
const db = require('../config/db');
const EmployeeModel = require('../models/employeeModel');
const LeaveTypeModel = require('../models/leaveTypeModel');
const LeaveRequestModel = require('../models/leaveRequestModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const ALLOWED_ROLES = ['Employee', 'Manager', 'HR'];
const ALLOWED_STATUSES = ['Active', 'Inactive'];

/**
 * GET /api/hr/employees
 * Lists all employees with annual leave taken count.
 */
async function listEmployees(req, res, next) {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const status = req.query.status && ALLOWED_STATUSES.includes(req.query.status)
      ? req.query.status
      : undefined;

    const employees = await EmployeeModel.findAll({ year, status });
    return sendSuccess(res, 200, 'Employees retrieved.', { year, employees });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/hr/employees
 * Adds a new employee and initializes their leave balances.
 */
async function createEmployee(req, res, next) {
  try {
    const { full_name, email, password, role, department, join_date, manager_id } = req.body;

    if (!full_name || !email || !password) {
      return sendError(res, 400, 'full_name, email, and password are required.');
    }

    if (role && !ALLOWED_ROLES.includes(role)) {
      return sendError(res, 400, 'Invalid role. Must be Employee, Manager, or HR.');
    }

    const existing = await EmployeeModel.findByEmailForAuth(email.trim());
    if (existing) {
      return sendError(res, 409, 'An employee with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const employee = await EmployeeModel.create({
      full_name: full_name.trim(),
      email: email.trim(),
      passwordHash,
      role: role || 'Employee',
      department: department ? department.trim() : 'General',
      join_date: join_date || null,
      manager_id: manager_id || null,
    });

    return sendSuccess(res, 201, 'Employee created successfully.', { employee });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/hr/employees/:id
 * Edits employee details or deactivates/activates an account.
 */
async function updateEmployee(req, res, next) {
  try {
    const employeeId = Number(req.params.id);
    const { full_name, email, role, department, status, manager_id } = req.body;

    if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
      return sendError(res, 400, 'Invalid role. Must be Employee, Manager, or HR.');
    }
    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return sendError(res, 400, 'Invalid status. Must be Active or Inactive.');
    }

    const updated = await EmployeeModel.updateById(employeeId, {
      full_name,
      email,
      role,
      department,
      status,
      manager_id,
    });

    if (!updated) {
      return sendError(res, 404, 'Employee not found.');
    }

    return sendSuccess(res, 200, 'Employee updated successfully.', { employee: updated });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/hr/leave-types
 * Creates a new leave type and provisions balances for active employees.
 */
async function createLeaveType(req, res, next) {
  try {
    const { type_name, default_days, description } = req.body;
    if (!type_name || default_days === undefined) {
      return sendError(res, 400, 'type_name and default_days are required.');
    }

    const leaveType = await LeaveTypeModel.create({
      type_name: String(type_name).trim(),
      default_days: Number(default_days),
      description: description ? String(description).trim() : null,
    });

    return sendSuccess(res, 201, 'Leave type created successfully.', { leave_type: leaveType });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/hr/leave-types/:id
 * Updates an existing leave type.
 */
async function updateLeaveType(req, res, next) {
  try {
    const leaveTypeId = Number(req.params.id);
    const { type_name, default_days, description } = req.body;

    const updated = await LeaveTypeModel.updateById(leaveTypeId, {
      type_name,
      default_days: default_days !== undefined ? Number(default_days) : undefined,
      description,
    });

    if (!updated) {
      return sendError(res, 404, 'Leave type not found.');
    }

    return sendSuccess(res, 200, 'Leave type updated successfully.', { leave_type: updated });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/hr/requests
 * Lists all leave requests across the organization.
 */
async function listAllRequests(req, res, next) {
  try {
    const allowedStatuses = ['Pending', 'Approved', 'Rejected'];
    const status = req.query.status && allowedStatuses.includes(req.query.status)
      ? req.query.status
      : undefined;

    const requests = await LeaveRequestModel.findAll({ status });
    return sendSuccess(res, 200, 'All leave requests retrieved.', { requests });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/hr/reports/summary?year=2026
 * Returns HR dashboard KPI summary and per-employee annual leave totals.
 */
async function getSummaryReport(req, res, next) {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();

    const kpiRes = await db.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'Approved' AND EXTRACT(YEAR FROM start_date) = $1)::int AS approved_this_year,
         COUNT(*) FILTER (WHERE status = 'Pending')::int AS waiting_for_approval,
         COUNT(*) FILTER (WHERE status = 'Approved' AND CURRENT_DATE BETWEEN start_date AND end_date)::int AS on_leave_today
       FROM leave_request`,
      [year]
    );

    const employees = await EmployeeModel.findAll({ year });

    return sendSuccess(res, 200, 'HR summary report generated.', {
      year,
      summary: kpiRes.rows[0],
      leaves_per_employee: employees.map((emp) => ({
        employee_id: emp.employee_id,
        full_name: emp.full_name,
        role: emp.role,
        department: emp.department,
        status: emp.status,
        leaves_taken_year: emp.leaves_taken_year,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/hr/reports/on-leave-today?date=YYYY-MM-DD
 * Lists employees with approved leave covering the target date (defaults to CURRENT_DATE).
 */
async function getOnLeaveTodayReport(req, res, next) {
  try {
    const targetDate = req.query.date || null;
    const { rows } = await db.query(
      `SELECT lr.request_id,
              e.employee_id,
              e.full_name,
              e.email,
              e.department,
              lt.type_name AS leave_type,
              TO_CHAR(lr.start_date, 'YYYY-MM-DD') AS start_date,
              TO_CHAR(lr.end_date, 'YYYY-MM-DD') AS end_date,
              lr.total_days
       FROM leave_request lr
       JOIN employee e ON lr.employee_id = e.employee_id
       JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
       WHERE lr.status = 'Approved'
         AND COALESCE($1::date, CURRENT_DATE) BETWEEN lr.start_date AND lr.end_date
       ORDER BY e.full_name ASC`,
      [targetDate]
    );

    return sendSuccess(res, 200, 'On-leave report generated.', {
      date: targetDate || new Date().toISOString().slice(0, 10),
      count: rows.length,
      employees_on_leave: rows,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listEmployees,
  createEmployee,
  updateEmployee,
  createLeaveType,
  updateLeaveType,
  listAllRequests,
  getSummaryReport,
  getOnLeaveTodayReport,
};
