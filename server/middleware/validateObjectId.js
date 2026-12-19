import ApiError from '../utils/ApiError.js';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

/**
 * Reject route parameters that are not 24-character MongoDB ObjectIds.
 */
const validateObjectId = (paramName = 'id') => (req, _res, next) => {
  const value = req.params[paramName];

  if (!OBJECT_ID_PATTERN.test(value || '')) {
    return next(new ApiError(400, `Invalid ${paramName}: expected a 24-character MongoDB ID`));
  }

  return next();
};

export { OBJECT_ID_PATTERN };
export default validateObjectId;
