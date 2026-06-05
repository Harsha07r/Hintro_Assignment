const TelegramBot = require('node-telegram-bot-api');
const logger = require('../utils/logger');

let bot = null;

const getBot = () => {
  if (!bot) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      throw new Error('TELEGRAM_BOT_TOKEN environment variable is not set');
    }
    // polling:false — we only send messages, never receive
    bot = new TelegramBot(token, { polling: false });
  }
  return bot;
};

const formatReminderMessage = (actionItem) => {
  const dueDate = new Date(actionItem.dueDate).toISOString().split('T')[0];
  return (
    `⚠️ *Reminder: Action Item Overdue*\n\n` +
    `*Task:* ${actionItem.task}\n` +
    `*Assigned To:* ${actionItem.assignee}\n` +
    `*Due Date:* ${dueDate}\n` +
    `*Status:* ${actionItem.status}`
  );
};

const sendReminder = async (actionItem) => {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) {
    throw new Error('TELEGRAM_CHAT_ID environment variable is not set');
  }

  const message = formatReminderMessage(actionItem);
  const telegramBot = getBot();

  await telegramBot.sendMessage(chatId, message, { parse_mode: 'Markdown' });

  logger.info('Telegram reminder sent', {
    actionItemId: actionItem._id,
    assignee: actionItem.assignee,
    chatId,
  });

  return message;
};

module.exports = { sendReminder, formatReminderMessage };
