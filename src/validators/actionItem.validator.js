const { body, param, query } = require('express-validator');
const { STATUS } = require('../models/ActionItem');

const createActionItemValidator = [
  body('task')
    .trim()
    .notEmpty().withMessage('Task description is required')
    .isLength({ min: 3 }).withMessage('Task must be at least 3 characters'),

  body('assignee')
    .trim()
    .notEmpty().withMessage('Assignee is required'),

  body('dueDate')
    .notEmpty().withMessage('Due date is required')
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date'),

  body('meetingId')
    .notEmpty().withMessage('Meeting ID is required')
    .isMongoId().withMessage('Meeting ID must be a valid MongoDB ObjectId'),

  body('citations')
    .optional()
    .isArray().withMessage('Citations must be an array'),

  body('citations.*.timestamp')
    .optional()
    .notEmpty().withMessage('Citation timestamp is required'),
];

const updateStatusValidator = [
  param('id')
    .isMongoId().withMessage('Action item ID must be a valid MongoDB ObjectId'),

  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(Object.values(STATUS))
    .withMessage(`Status must be one of: ${Object.values(STATUS).join(', ')}`),
];

const listActionItemsValidator = [
  query('status')
    .optional()
    .isIn(Object.values(STATUS))
    .withMessage(`Status must be one of: ${Object.values(STATUS).join(', ')}`),

  query('meetingId')
    .optional()
    .isMongoId().withMessage('meetingId must be a valid MongoDB ObjectId'),

  query('assignee')
    .optional()
    .trim(),
];

const actionItemIdValidator = [
  param('id')
    .isMongoId().withMessage('Action item ID must be a valid MongoDB ObjectId'),
];

module.exports = {
  createActionItemValidator,
  updateStatusValidator,
  listActionItemsValidator,
  actionItemIdValidator,
};
