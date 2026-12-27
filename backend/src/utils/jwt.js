const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for an authenticated LeaveMate user.
 */
function signToken(employee) {
  return jwt.sign(
    {
      employee_id: employee.employee_id,
      email: employee.email,
      role: employee.role,
    },
    process.env.JWT_SECRET || 'leavemate_sprint1_dev_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

/**
 * Verifies a JWT and returns the decoded payload.
 */
function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'leavemate_sprint1_dev_secret');
}

module.exports = {
  signToken,
  verifyToken,
};
