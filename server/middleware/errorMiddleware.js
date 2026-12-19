import ApiError from '../utils/ApiError.js';

/** Return a JSON 404 for unknown routes. */
export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized error handler.
 * Converts known errors into clean JSON responses and hides internal details for 500s.
 */
export const errorHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Server error';
  let errors = err.errors;

  if (err instanceof ApiError) {
    // Values already set above.
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'}`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message =
      field === 'email'
        ? 'An account with this email already exists'
        : `${field.charAt(0).toUpperCase()}${field.slice(1)} already exists`;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
    if (process.env.NODE_ENV === 'production') {
      message = 'Something went wrong on the server';
    }
  }

  const body = { success: false, message };

  if (errors && Object.keys(errors).length > 0) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
};
