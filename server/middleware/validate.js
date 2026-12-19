import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Convert express-validator results into a 400 response with one message per field.
 */
const validate = (req, _res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = {};

  for (const error of result.array({ onlyFirstError: true })) {
    if (!errors[error.path]) {
      errors[error.path] = error.msg;
    }
  }

  return next(new ApiError(400, 'Validation failed', errors));
};

export default validate;
