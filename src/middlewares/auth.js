const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, ERROR_CODES } = require('../utils/errors');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'Authorization token required', 401);
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new AppError(ERROR_CODES.TOKEN_EXPIRED, 'Token has expired', 401);
      }
      throw new AppError(ERROR_CODES.TOKEN_INVALID, 'Invalid token', 401);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED, 'User no longer exists', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = authenticate;
