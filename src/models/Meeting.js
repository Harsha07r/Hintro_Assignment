const mongoose = require('mongoose');

const transcriptEntrySchema = new mongoose.Schema(
  {
    timestamp: {
      type: String,
      required: [true, 'Timestamp is required'],
      trim: true,
    },
    speaker: {
      type: String,
      required: [true, 'Speaker is required'],
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Text is required'],
      trim: true,
    },
  },
  { _id: false },
);

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    participants: {
      type: [String],
      validate: {
        validator: (arr) => arr.every((e) => /^\S+@\S+\.\S+$/.test(e)),
        message: 'All participants must be valid email addresses',
      },
      default: [],
    },
    meetingDate: {
      type: Date,
      required: [true, 'Meeting date is required'],
    },
    transcript: {
      type: [transcriptEntrySchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
);

meetingSchema.index({ createdBy: 1, createdAt: -1 });
meetingSchema.index({ meetingDate: -1 });

module.exports = mongoose.model('Meeting', meetingSchema);
