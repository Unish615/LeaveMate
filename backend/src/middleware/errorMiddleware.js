const { sendError } = require('../utils/apiResponse');

const PG_ERROR_MAP = {
  '23505': { status: 409, message: 'A record with this unique value already exists.' },
  '23503': { status: 400, message: 'Referenced record does not exist.' },
  '23514': { status: 400, message: 'Input violates a database validation constraint.' },
  '22P02': { status: 400, message: 'Invalid syntax or parameter type.' },
};

/**
 * Handles unmatched API routes.
 */
function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

/**
 * Centralized Express error handler.
 */
function errorHandler(err, req, res, _next) {
  if (err.statusCode) {
    return sendError(res, err.statusCode, err.message);
  }

  if (err.code && PG_ERROR_MAP[err.code]) {
    const mapped = PG_ERROR_MAP[err.code];
    return sendError(res, mapped.status, err.detail || mapped.message);
  }

  console.error('Unhandled error:', err);
  return sendError(res, 500, 'Internal server error.');
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
