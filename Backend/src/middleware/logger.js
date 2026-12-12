/**
 * Logs each completed HTTP request with its method, path, status, and duration.
 */
function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    console.log(
      `${req.method} ${req.path} ${res.statusCode} ${durationMs}ms`
    );
  });

  return next();
}

module.exports = requestLogger;
