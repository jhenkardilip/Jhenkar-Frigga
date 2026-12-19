import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

/**
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user: user.toJSON(), token },
  });
});

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  // Use the same message for unknown email and wrong password.
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user);

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { user: user.toJSON(), token },
  });
});

/**
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user.toJSON() },
  });
});

/**
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  if (name === undefined && email === undefined) {
    throw new ApiError(400, 'Provide a name or email to update');
  }

  if (email !== undefined && email !== req.user.email) {
    const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });

    if (existingUser) {
      throw new ApiError(409, 'An account with this email already exists');
    }
  }

  if (name !== undefined) req.user.name = name;
  if (email !== undefined) req.user.email = email;

  await req.user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: req.user.toJSON() },
  });
});
