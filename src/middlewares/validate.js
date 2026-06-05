const { validationResult } = require('express-validator');
const { ERROR_CODES } = require('../utils/errors');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join(', ');
    return res.status(400).json({
      traceId: res.locals.traceId,
      success: false,
      error: { code: ERROR_CODES.VALIDATION_ERROR, message: messages },
    });
  }
  next();
};

module.exports = validate;
