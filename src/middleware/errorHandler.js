function errorResponse(res, statusCode, code, message) {
  return res.status(statusCode).json({
    error: { code, message },
  });
}

function notFound(req, res) {
  return errorResponse(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.path} not found`);
}

function globalErrorHandler(err, req, res, _next) {
  console.error('Unhandled error:', err);
  return errorResponse(res, 500, 'INTERNAL_ERROR', 'An unexpected error occurred');
}

module.exports = { errorResponse, notFound, globalErrorHandler };
