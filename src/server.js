require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');
const { startReminderJob } = require('./jobs/reminderJob');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      logger.info(`Meeting Intelligence Service running`, {
        port: PORT,
        env: process.env.NODE_ENV || 'development',
        docs: `http://localhost:${PORT}/api-docs`,
      });
    });

    // Start cron job only in production-like environments
    if (process.env.NODE_ENV !== 'test') {
      startReminderJob();
    }

    // Graceful shutdown
    const shutdown = (signal) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled rejection', { error: err.message, stack: err.stack });
      server.close(() => process.exit(1));
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
};

start();
