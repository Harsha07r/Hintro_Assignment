const cron = require('node-cron');
const ActionItem = require('../models/ActionItem');
const ReminderHistory = require('../models/ReminderHistory');
const { sendReminder } = require('../services/telegram.service');
const logger = require('../utils/logger');

const processOverdueReminders = async () => {
  logger.info('Reminder job started');

  const overdueItems = await ActionItem.find({
    status: { $ne: 'COMPLETED' },
    dueDate: { $lt: new Date() },
  });

  if (overdueItems.length === 0) {
    logger.info('Reminder job: no overdue items found');
    return;
  }

  logger.info(`Reminder job: found ${overdueItems.length} overdue item(s)`);

  let successCount = 0;
  let errorCount = 0;

  for (const item of overdueItems) {
    try {
      const message = await sendReminder(item);

      await ReminderHistory.create({
        actionItemId: item._id,
        sentAt: new Date(),
        channel: 'telegram',
        message,
      });

      successCount++;
      logger.info('Reminder sent and recorded', { actionItemId: item._id, assignee: item.assignee });
    } catch (err) {
      errorCount++;
      logger.error('Failed to send reminder', { actionItemId: item._id, error: err.message });
    }
  }

  logger.info('Reminder job complete', { successCount, errorCount, total: overdueItems.length });
};

const startReminderJob = () => {
  // Run every hour at minute 0
  const job = cron.schedule('0 * * * *', async () => {
    try {
      await processOverdueReminders();
    } catch (err) {
      logger.error('Reminder job encountered an unhandled error', { error: err.message });
    }
  });

  logger.info('Reminder cron job scheduled (every hour)');
  return job;
};

module.exports = { startReminderJob, processOverdueReminders };
