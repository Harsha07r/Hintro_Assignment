const { body, param, query } = require('express-validator');

const createMeetingValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),

  body('meetingDate')
    .notEmpty().withMessage('Meeting date is required')
    .isISO8601().withMessage('Meeting date must be a valid ISO 8601 date'),

  body('participants')
    .optional()
    .isArray().withMessage('Participants must be an array'),

  body('participants.*')
    .optional()
    .isEmail().withMessage('Each participant must be a valid email address'),

  body('transcript')
    .optional()
    .isArray().withMessage('Transcript must be an array'),

  body('transcript.*.timestamp')
    .optional()
    .notEmpty().withMessage('Transcript entry timestamp is required'),

  body('transcript.*.speaker')
    .optional()
    .notEmpty().withMessage('Transcript entry speaker is required'),

  body('transcript.*.text')
    .optional()
    .notEmpty().withMessage('Transcript entry text is required'),
];

const getMeetingValidator = [
  param('id')
    .isMongoId().withMessage('Meeting ID must be a valid MongoDB ObjectId'),
];

const listMeetingsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

module.exports = { createMeetingValidator, getMeetingValidator, listMeetingsValidator };
