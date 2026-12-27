const { verifyToken } = require('../utils/jwt');
const { sendError } = require('../utils/apiResponse');
const EmployeeModel = require('../models/employeeModel');

/**
 * Authenticates requests via Bearer JWT and attaches the active employee to req.user.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Authentication required. Please provide a Bearer token.');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return sendError(res, 401, 'Authentication token is missing.');
    }

    const decoded = verifyToken(token);
    const employee = await EmployeeModel.findById(decoded.employee_id);

    if (!employee) {
      return sendError(res, 401, 'Account no longer exists.');
    }

    if (employee.status !== 'Active') {
      return sendError(res, 403, 'Account is inactive. Please contact HR.');
    }

    req.user = employee;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Session expired. Please log in again.');
    }
    return sendError(res, 401, 'Invalid authentication token.');
  }
}

module.exports = {
  authenticate,
};
