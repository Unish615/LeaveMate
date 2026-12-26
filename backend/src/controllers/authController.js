const bcrypt = require('bcryptjs');
const EmployeeModel = require('../models/employeeModel');
const { signToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/login
 * Authenticates Employee, Manager, or HR and returns a JWT token.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      return sendError(res, 400, 'Enter a valid email address.');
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
    const { full_name, email, password, department } = req.body || {};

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
    if (department !== undefined && (typeof department !== 'string' || department.trim().length > 50)) {
      return sendError(res, 400, 'Department must be 50 characters or fewer.');
    }

    const existing = await EmployeeModel.findByEmailForAuth(email.trim());
    if (existing) {
      return sendError(res, 409, 'An employee with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await EmployeeModel.create({
      full_name: full_name.trim(),
      email: email.trim(),
      passwordHash,
      // Public self-registration must never grant manager or HR privileges.
      role: 'Employee',
      department: department ? department.trim() : 'General',
      manager_id: null,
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
