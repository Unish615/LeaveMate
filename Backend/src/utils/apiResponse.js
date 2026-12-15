/**
 * Standard JSON success response helper.
 */
function sendSuccess(res, statusCode, message, data = null) {
  const payload = { success: true, message };
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

/**
 * Standard JSON error response helper.
 */
function sendError(res, statusCode, message, errors = null) {
  const payload = { success: false, message };
  if (errors !== null) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendError,
};
