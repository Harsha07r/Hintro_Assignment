const logger = require('../utils/logger');
const { ERROR_CODES } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
  const traceId = res.locals.traceId || req.traceId || 'unknown';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    logger.warn('Validation error', { traceId, path: req.path, message });
    return res.status(400).json({
      traceId,
      success: false,
      error: { code: ERROR_CODES.VALIDATION_ERROR, message },
    });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    const message = `${field} already exists`;
    logger.warn('Duplicate key error', { traceId, field });
    return res.status(409).json({
      traceId,
      success: false,
      error: { code: ERROR_CODES.EMAIL_ALREADY_EXISTS, message },
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    logger.warn('Cast error', { traceId, path: req.path });
    return res.status(400).json({
      traceId,
      success: false,
      error: { code: ERROR_CODES.VALIDATION_ERROR, message: `Invalid ${err.path}: ${err.value}` },
    });
  }

  // Operational (AppError)
  if (err.isOperational) {
    logger.warn('Operational error', { traceId, code: err.code, message: err.message });
    return res.status(err.statusCode || 400).json({
      traceId,
      success: false,
      error: { code: err.code, message: err.message },
    });
  }

  // Unknown errors
  logger.error('Unhandled error', { traceId, error: err.message, stack: err.stack });
  return res.status(500).json({
    traceId,
    success: false,
    error: { code: ERROR_CODES.INTERNAL_ERROR, message: 'An unexpected error occurred' },
  });
};

module.exports = errorHandler;
