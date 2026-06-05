const ActionItem = require('../models/ActionItem');
const Meeting = require('../models/Meeting');
const { sendSuccess } = require('../utils/response');
const { AppError, ERROR_CODES } = require('../utils/errors');
const logger = require('../utils/logger');

const createActionItem = async (req, res, next) => {
  try {
    const { task, assignee, dueDate, meetingId, citations } = req.body;

    // Ensure the referenced meeting exists and belongs to the authenticated user
    const meeting = await Meeting.findOne({ _id: meetingId, createdBy: req.user._id });
    if (!meeting) {
      throw new AppError(ERROR_CODES.MEETING_NOT_FOUND, 'Meeting not found', 404);
    }

    const actionItem = await ActionItem.create({
      task,
      assignee,
      dueDate,
      meetingId,
      citations: citations || [],
    });

    logger.info('Action item created', { traceId: req.traceId, actionItemId: actionItem._id });

    return sendSuccess(res, { actionItem }, 201);
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    // Only allow update if action item belongs to a meeting owned by the user
    const actionItem = await ActionItem.findById(req.params.id).populate('meetingId');
    if (!actionItem) {
      throw new AppError(ERROR_CODES.ACTION_ITEM_NOT_FOUND, 'Action item not found', 404);
    }

    const meeting = await Meeting.findOne({
      _id: actionItem.meetingId,
      createdBy: req.user._id,
    });
    if (!meeting) {
      throw new AppError(ERROR_CODES.ACTION_ITEM_NOT_FOUND, 'Action item not found', 404);
    }

    actionItem.status = status;
    await actionItem.save();

    logger.info('Action item status updated', {
      traceId: req.traceId,
      actionItemId: actionItem._id,
      status,
    });

    return sendSuccess(res, { actionItem });
  } catch (err) {
    next(err);
  }
};

const listActionItems = async (req, res, next) => {
  try {
    const { status, assignee, meetingId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (assignee) filter.assignee = new RegExp(assignee, 'i');

    if (meetingId) {
      // Verify the meeting belongs to the user
      const meeting = await Meeting.findOne({ _id: meetingId, createdBy: req.user._id });
      if (!meeting) {
        throw new AppError(ERROR_CODES.MEETING_NOT_FOUND, 'Meeting not found', 404);
      }
      filter.meetingId = meetingId;
    } else {
      // Only return action items for meetings owned by this user
      const userMeetings = await Meeting.find({ createdBy: req.user._id }).select('_id');
      filter.meetingId = { $in: userMeetings.map((m) => m._id) };
    }

    const actionItems = await ActionItem.find(filter)
      .sort({ dueDate: 1, createdAt: -1 })
      .populate('meetingId', 'title meetingDate');

    return sendSuccess(res, { actionItems, total: actionItems.length });
  } catch (err) {
    next(err);
  }
};

const getOverdueActionItems = async (req, res, next) => {
  try {
    const userMeetings = await Meeting.find({ createdBy: req.user._id }).select('_id');
    const meetingIds = userMeetings.map((m) => m._id);

    const overdueItems = await ActionItem.find({
      meetingId: { $in: meetingIds },
      status: { $ne: 'COMPLETED' },
      dueDate: { $lt: new Date() },
    })
      .sort({ dueDate: 1 })
      .populate('meetingId', 'title meetingDate');

    logger.info('Overdue action items fetched', {
      traceId: req.traceId,
      count: overdueItems.length,
    });

    return sendSuccess(res, { actionItems: overdueItems, total: overdueItems.length });
  } catch (err) {
    next(err);
  }
};

module.exports = { createActionItem, updateStatus, listActionItems, getOverdueActionItems };
