/**
 * Wraps an async route handler so rejected promises go to Express error middleware.
 */
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export default asyncHandler;
