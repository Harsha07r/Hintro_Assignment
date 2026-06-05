const mongoose = require('mongoose');

const reminderHistorySchema = new mongoose.Schema(
  {
    actionItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ActionItem',
      required: [true, 'Action item ID is required'],
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    channel: {
      type: String,
      required: [true, 'Channel is required'],
      trim: true,
      default: 'telegram',
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
  },
  { timestamps: false },
);

reminderHistorySchema.index({ actionItemId: 1, sentAt: -1 });

module.exports = mongoose.model('ReminderHistory', reminderHistorySchema);
