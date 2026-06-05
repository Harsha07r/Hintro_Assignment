const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess } = require('../utils/response');
const { AppError, ERROR_CODES } = require('../utils/errors');
const logger = require('../utils/logger');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError(ERROR_CODES.EMAIL_ALREADY_EXISTS, 'Email is already registered', 409);
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    logger.info('User registered', { traceId: req.traceId, userId: user._id, email });

    return sendSuccess(res, { token, user }, 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, 'Invalid email or password', 401);
    }

    const token = signToken(user._id);

    logger.info('User logged in', { traceId: req.traceId, userId: user._id });

    // Strip password from response
    user.password = undefined;
    return sendSuccess(res, { token, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };
