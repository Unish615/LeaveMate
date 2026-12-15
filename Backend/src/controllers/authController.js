const bcrypt = require('bcryptjs');
const EmployeeModel = require('../models/employeeModel');
const { signToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const ALLOWED_ROLES = ['Employee', 'Manager', 'HR'];

/**
 * POST /api/auth/login
 * Authenticates Employee, Manager, or HR and returns a JWT token.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const employee = await EmployeeModel.findByEmailForAuth(email.trim());
    if (!employee) {
      return sendError(res, 401, 'Email or password is incorrect. Try again.');
    }

    if (employee.status !== 'Active') {
      return sendError(res, 403, 'Account is inactive. Please contact HR.');
    }

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) {
      return sendError(res, 401, 'Email or password is incorrect. Try again.');
    }

    const token = signToken(employee);
    const profile = await EmployeeModel.findById(employee.employee_id);

    return sendSuccess(res, 200, 'Login successful.', {
      token,
      user: profile,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/register
 * Registers a new user account and initializes leave balances for the current year.
 */
async function register(req, res, next) {
  try {
    const { full_name, email, password, department, role, manager_id } = req.body;

    if (!full_name || !email || !password) {
      return sendError(res, 400, 'full_name, email, and password are required.');
    }

    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters long.');
    }

    const assignedRole = role && ALLOWED_ROLES.includes(role) ? role : 'Employee';
    const existing = await EmployeeModel.findByEmailForAuth(email.trim());
    if (existing) {
      return sendError(res, 409, 'An employee with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await EmployeeModel.create({
      full_name: full_name.trim(),
      email: email.trim(),
      passwordHash,
      role: assignedRole,
      department: department ? department.trim() : 'General',
      manager_id: manager_id || null,
    });

    const token = signToken(created);
    return sendSuccess(res, 201, 'Account registered successfully.', {
      token,
      user: created,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile.
 */
async function getMe(req, res) {
  return sendSuccess(res, 200, 'Authenticated user profile fetched.', {
    user: req.user,
  });
}

/**
 * POST /api/auth/logout
 * Stateless JWT logout confirmation endpoint.
 */
async function logout(_req, res) {
  return sendSuccess(res, 200, 'Logged out successfully.');
}

/**
 * PATCH /api/auth/change-password
 * Allows the logged-in user to update their password.
 */
async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return sendError(res, 400, 'current_password and new_password are required.');
    }
    if (new_password.length < 6) {
      return sendError(res, 400, 'New password must be at least 6 characters long.');
    }

    const employee = await EmployeeModel.findByEmailForAuth(req.user.email);
    const isMatch = await bcrypt.compare(current_password, employee.password);
    if (!isMatch) {
      return sendError(res, 401, 'Current password is incorrect.');
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await EmployeeModel.updatePassword(req.user.employee_id, newHash);

    return sendSuccess(res, 200, 'Password updated successfully.');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  register,
  getMe,
  logout,
  changePassword,
};
