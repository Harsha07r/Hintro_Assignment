const ERROR_CODES = {
  // Auth
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  UNAUTHORIZED: 'UNAUTHORIZED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',

  // Resources
  NOT_FOUND: 'NOT_FOUND',
  MEETING_NOT_FOUND: 'MEETING_NOT_FOUND',
  ACTION_ITEM_NOT_FOUND: 'ACTION_ITEM_NOT_FOUND',

  // AI
  AI_GENERATION_ERROR: 'AI_GENERATION_ERROR',
  AI_INVALID_RESPONSE: 'AI_INVALID_RESPONSE',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
};

class AppError extends Error {
  constructor(code, message, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

module.exports = { ERROR_CODES, AppError };
