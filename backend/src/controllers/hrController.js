const bcrypt = require('bcryptjs');
const db = require('../config/db');
const EmployeeModel = require('../models/employeeModel');
const LeaveTypeModel = require('../models/leaveTypeModel');
const LeaveRequestModel = require('../models/leaveRequestModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const ALLOWED_ROLES = ['Employee', 'Manager', 'HR'];
const ALLOWED_STATUSES = ['Active', 'Inactive'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validLeaveTypeInput({ type_name, default_days }) {
  return typeof type_name === 'string'
    && type_name.trim().length > 0
    && type_name.trim().length <= 50
    && default_days !== null
    && default_days !== undefined
    && String(default_days).trim() !== ''
    && Number.isInteger(Number(default_days))
    && Number(default_days) >= 0;
}

/** GET /api/hr/leave-types */
async function listLeaveTypes(_req, res, next) {
  try {
    const leaveTypes = await LeaveTypeModel.findAll();
    return sendSuccess(res, 200, 'Leave types retrieved.', { leave_types: leaveTypes });
  } catch (err) {
    return next(err);
  }
}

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

async function getEmployee(req, res, next) {
  try {
    const employeeId = Number(req.params.id);
    if (!Number.isInteger(employeeId) || employeeId < 1) return sendError(res, 400, 'Employee ID must be a positive integer.');
    const employee = await EmployeeModel.findById(employeeId);
    if (!employee) return sendError(res, 404, 'Employee not found.');
    return sendSuccess(res, 200, 'Employee retrieved.', { employee });
  } catch (err) { return next(err); }
}

/**
 * POST /api/hr/employees
 * Adds a new employee and initializes their leave balances.
 */
async function createEmployee(req, res, next) {
  try {
    const { full_name, email, password, role, department, join_date, manager_id } = req.body || {};

    if (typeof full_name !== 'string' || typeof email !== 'string' || typeof password !== 'string' || !full_name.trim() || !email.trim() || !password) {
      return sendError(res, 400, 'full_name, email, and password are required.');
    }

    if (String(full_name).trim().length < 2 || String(full_name).trim().length > 100) {
      return sendError(res, 400, 'Full name must be between 2 and 100 characters.');
    }
    if (!EMAIL_PATTERN.test(String(email).trim())) {
      return sendError(res, 400, 'Enter a valid email address.');
    }
    if (typeof password !== 'string' || password.length < 8 || !/\d/.test(password)) {
      return sendError(res, 400, 'Password must be at least 8 characters and include a number.');
    }

    if (role && !ALLOWED_ROLES.includes(role)) {
      return sendError(res, 400, 'Invalid role. Must be Employee, Manager, or HR.');
    }
    if (department !== undefined && (typeof department !== 'string' || !department.trim() || department.trim().length > 50)) {
      return sendError(res, 400, 'Department must be between 1 and 50 characters.');
    }
    let assignedManagerId = null;
    if (manager_id !== undefined && manager_id !== null && manager_id !== '') {
      assignedManagerId = Number(manager_id);
      const manager = Number.isInteger(assignedManagerId) && assignedManagerId > 0
        ? await EmployeeModel.findById(assignedManagerId)
        : null;
      if (!manager || manager.role !== 'Manager') return sendError(res, 400, 'Choose an existing manager account.');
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
      manager_id: assignedManagerId,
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
    const { full_name, email, role, department, status, manager_id } = req.body || {};

    if (!Number.isInteger(employeeId) || employeeId < 1) {
      return sendError(res, 400, 'Employee ID must be a positive integer.');
    }
    if (!Object.keys(req.body || {}).some((key) => ['full_name', 'email', 'role', 'department', 'status', 'manager_id'].includes(key))) {
      return sendError(res, 400, 'Provide an employee field to update.');
    }
    if (full_name !== undefined && (typeof full_name !== 'string' || full_name.trim().length < 2 || full_name.trim().length > 100)) {
      return sendError(res, 400, 'Full name must be between 2 and 100 characters.');
    }
    if (email !== undefined && (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()))) {
      return sendError(res, 400, 'Enter a valid email address.');
    }
    if (department !== undefined && (typeof department !== 'string' || !department.trim() || department.trim().length > 50)) {
      return sendError(res, 400, 'Department must be between 1 and 50 characters.');
    }

    if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
      return sendError(res, 400, 'Invalid role. Must be Employee, Manager, or HR.');
    }
    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return sendError(res, 400, 'Invalid status. Must be Active or Inactive.');
    }
    if (manager_id !== undefined && manager_id !== null && manager_id !== '') {
      const managerId = Number(manager_id);
      if (!Number.isInteger(managerId) || managerId < 1 || managerId === employeeId) {
        return sendError(res, 400, 'Manager ID must refer to another employee.');
      }
      const manager = await EmployeeModel.findById(managerId);
      if (!manager || manager.role !== 'Manager') return sendError(res, 400, 'Choose an existing manager account.');
    }

    const updated = await EmployeeModel.updateById(employeeId, {
      full_name: full_name?.trim(),
      email: email?.trim(),
      role,
      department: department?.trim(),
      status,
      manager_id: manager_id === '' ? null : (manager_id === undefined ? undefined : (manager_id === null ? null : Number(manager_id))),
    });

    if (!updated) {
      return sendError(res, 404, 'Employee not found.');
    }

    return sendSuccess(res, 200, 'Employee updated successfully.', { employee: updated });
  } catch (err) {
    return next(err);
  }
}

async function deactivateEmployee(req, res, next) {
  try {
    const employeeId = Number(req.params.id);
    if (!Number.isInteger(employeeId) || employeeId < 1) return sendError(res, 400, 'Employee ID must be a positive integer.');
    if (employeeId === req.user.employee_id) return sendError(res, 400, 'You cannot deactivate your own HR account.');
    const employee = await EmployeeModel.updateById(employeeId, { status: 'Inactive' });
    if (!employee) return sendError(res, 404, 'Employee not found.');
    return sendSuccess(res, 200, 'Employee deactivated. Leave history has been kept.', { employee });
  } catch (err) { return next(err); }
}

/**
 * POST /api/hr/leave-types
 * Creates a new leave type and provisions balances for active employees.
 */
async function createLeaveType(req, res, next) {
  try {
    const { type_name, default_days, description } = req.body;
    if (!validLeaveTypeInput({ type_name, default_days })) {
      return sendError(res, 400, 'Enter a leave type name (up to 50 characters) and a whole number of days (0 or more).');
    }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 255)) {
      return sendError(res, 400, 'Description must be 255 characters or fewer.');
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

    if (!Number.isInteger(leaveTypeId) || leaveTypeId < 1) {
      return sendError(res, 400, 'Leave type ID must be a positive integer.');
    }
    if (type_name !== undefined && (typeof type_name !== 'string' || !type_name.trim() || type_name.trim().length > 50)) {
      return sendError(res, 400, 'Leave type name must be between 1 and 50 characters.');
    }
    if (default_days !== undefined && (default_days === null || String(default_days).trim() === '' || !Number.isInteger(Number(default_days)) || Number(default_days) < 0)) {
      return sendError(res, 400, 'Default days must be a whole number of 0 or more.');
    }
    if (description !== undefined && description !== null && (typeof description !== 'string' || description.length > 255)) {
      return sendError(res, 400, 'Description must be 255 characters or fewer.');
    }

    const updated = await LeaveTypeModel.updateById(leaveTypeId, {
      type_name: type_name === undefined ? undefined : type_name.trim(),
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
 * DELETE /api/hr/leave-types/:id
 * Removes a leave type if no leave requests refer to it.
 */
async function deleteLeaveType(req, res, next) {
  try {
    const leaveTypeId = Number(req.params.id);
    if (!Number.isInteger(leaveTypeId) || leaveTypeId < 1) {
      return sendError(res, 400, 'Leave type ID must be a positive integer.');
    }

    const result = await LeaveTypeModel.deleteById(leaveTypeId);
    if (!result.found) return sendError(res, 404, 'Leave type not found.');
    if (result.inUse) {
      return sendError(res, 409, 'This leave type has request history and cannot be deleted.');
    }

    return sendSuccess(res, 200, 'Leave type deleted successfully.');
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
    const allowedStatuses = ['Pending', 'Approved', 'Rejected', 'Cancelled'];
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
  getEmployee,
  listLeaveTypes,
  createEmployee,
  updateEmployee,
  deactivateEmployee,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
  listAllRequests,
  getSummaryReport,
  getOnLeaveTodayReport,
};
