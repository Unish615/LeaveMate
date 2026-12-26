const { sendError } = require('../utils/apiResponse');

const PG_ERROR_MAP = {
  '23505': { status: 409, message: 'A record with this unique value already exists.' },
  '23503': { status: 400, message: 'Referenced record does not exist.' },
  '23514': { status: 400, message: 'Input violates a database validation constraint.' },
  '22P02': { status: 400, message: 'Invalid syntax or parameter type.' },
  '42703': { status: 500, message: 'Database schema is out of date. Run npm run db:migrate-enhancements from the backend folder.' },
  '42P01': { status: 500, message: 'LeaveMate database tables are missing. For a new database, run npm run db:setup and then npm run db:migrate-enhancements.' },
};

/** Centralized Express error handler. */
function errorHandler(err, req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 413, 'The uploaded file is larger than the allowed limit.');
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
    return sendError(res, 400, 'Upload one file using the expected file field.');
  }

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

module.exports = errorHandler;
