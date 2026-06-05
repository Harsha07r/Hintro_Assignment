const mongoose = require('mongoose');

const STATUS = Object.freeze({
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
});

const citationSchema = new mongoose.Schema(
  {
    timestamp: {
      type: String,
      required: [true, 'Citation timestamp is required'],
      trim: true,
    },
  },
  { _id: false },
);

const actionItemSchema = new mongoose.Schema(
  {
    task: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      minlength: [3, 'Task must be at least 3 characters'],
    },
    assignee: {
      type: String,
      required: [true, 'Assignee is required'],
      trim: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(STATUS),
        message: 'Status must be PENDING, IN_PROGRESS, or COMPLETED',
      },
      default: STATUS.PENDING,
    },
    meetingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Meeting',
      required: [true, 'Meeting ID is required'],
    },
    citations: {
      type: [citationSchema],
      default: [],
    },
  },
  { timestamps: true },
);

actionItemSchema.index({ meetingId: 1 });
actionItemSchema.index({ status: 1, dueDate: 1 });
actionItemSchema.index({ assignee: 1 });

module.exports = mongoose.model('ActionItem', actionItemSchema);
module.exports.STATUS = STATUS;
