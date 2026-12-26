const { sendError } = require('../utils/apiResponse');

/** Handles requests that do not match any registered route. */
function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

module.exports = notFoundHandler;
