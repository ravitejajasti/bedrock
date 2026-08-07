const { errorResponse } = require('./errorHandler');

function validateJson(req, res, next) {
  if (['POST', 'PATCH', 'PUT'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      return errorResponse(res, 400, 'INVALID_CONTENT_TYPE', 'Content-Type must be application/json');
    }
  }
  next();
}

module.exports = validateJson;
