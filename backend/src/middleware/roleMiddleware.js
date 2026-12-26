const { sendError } = require('../utils/apiResponse');

/**
 * Restricts route access to users whose role is in allowedRoles.
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`
      );
    }
    return next();
  };
}

module.exports = {
  authorizeRoles,
};
