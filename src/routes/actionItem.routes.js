const express = require('express');
const {
  createActionItem,
  updateStatus,
  listActionItems,
  getOverdueActionItems,
} = require('../controllers/actionItem.controller');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createActionItemValidator,
  updateStatusValidator,
  listActionItemsValidator,
  actionItemIdValidator,
} = require('../validators/actionItem.validator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: ActionItems
 *   description: Action item management
 */

/**
 * @swagger
 * /api/action-items/overdue:
 *   get:
 *     summary: Get all overdue action items (status != COMPLETED and dueDate < today)
 *     tags: [ActionItems]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of overdue action items
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.get('/overdue', authenticate, getOverdueActionItems);

/**
 * @swagger
 * /api/action-items:
 *   post:
 *     summary: Create an action item
 *     tags: [ActionItems]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [task, assignee, dueDate, meetingId]
 *             properties:
 *               task:
 *                 type: string
 *                 example: Prepare release notes
 *               assignee:
 *                 type: string
 *                 example: Alice
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-06-20T00:00:00Z"
 *               meetingId:
 *                 type: string
 *                 example: 60d5ec49f1b2c8a1b8e4e1a1
 *               citations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     timestamp:
 *                       type: string
 *                       example: "00:20"
 *     responses:
 *       201:
 *         description: Action item created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.post('/', authenticate, createActionItemValidator, validate, createActionItem);

/**
 * @swagger
 * /api/action-items:
 *   get:
 *     summary: List action items with optional filters
 *     tags: [ActionItems]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, IN_PROGRESS, COMPLETED]
 *       - in: query
 *         name: assignee
 *         schema:
 *           type: string
 *       - in: query
 *         name: meetingId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of action items
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.get('/', authenticate, listActionItemsValidator, validate, listActionItems);

/**
 * @swagger
 * /api/action-items/{id}/status:
 *   patch:
 *     summary: Update action item status
 *     tags: [ActionItems]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, IN_PROGRESS, COMPLETED]
 *     responses:
 *       200:
 *         description: Status updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Action item not found
 */
router.patch('/:id/status', authenticate, updateStatusValidator, validate, updateStatus);

module.exports = router;
