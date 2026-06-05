const morgan = require('morgan');
const logger = require('../utils/logger');

// Custom morgan token for traceId
morgan.token('traceId', (req) => req.traceId || '-');

const morganFormat = ':method :url :status :res[content-length] - :response-time ms [traceId::traceId]';

const requestLogger = morgan(morganFormat, {
  stream: {
    write: (message) => logger.info(message.trim(), { type: 'http' }),
  },
  skip: (req) => req.path === '/health',
});

module.exports = requestLogger;
