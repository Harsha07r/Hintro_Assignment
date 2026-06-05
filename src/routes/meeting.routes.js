const express = require('express');
const {
  createMeeting,
  getMeeting,
  listMeetings,
  analyzeMeeting,
} = require('../controllers/meeting.controller');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createMeetingValidator,
  getMeetingValidator,
  listMeetingsValidator,
} = require('../validators/meeting.validator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Meetings
 *   description: Meeting management
 */

/**
 * @swagger
 * /api/meetings:
 *   post:
 *     summary: Create a new meeting
 *     tags: [Meetings]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, meetingDate]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Q3 Planning Meeting
 *               meetingDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-06-10T10:00:00Z"
 *               participants:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 example: ["alice@example.com", "bob@example.com"]
 *               transcript:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [timestamp, speaker, text]
 *                   properties:
 *                     timestamp:
 *                       type: string
 *                       example: "00:00"
 *                     speaker:
 *                       type: string
 *                       example: Alice
 *                     text:
 *                       type: string
 *                       example: Let's start the meeting.
 *     responses:
 *       201:
 *         description: Meeting created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, createMeetingValidator, validate, createMeeting);

/**
 * @swagger
 * /api/meetings:
 *   get:
 *     summary: List meetings with pagination
 *     tags: [Meetings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page (max 100)
 *     responses:
 *       200:
 *         description: List of meetings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
router.get('/', authenticate, listMeetingsValidator, validate, listMeetings);

/**
 * @swagger
 * /api/meetings/{id}:
 *   get:
 *     summary: Get a meeting by ID
 *     tags: [Meetings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Meeting MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Meeting details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Meeting not found
 */
router.get('/:id', authenticate, getMeetingValidator, validate, getMeeting);

/**
 * @swagger
 * /api/meetings/{id}/analyze:
 *   post:
 *     summary: Analyze meeting transcript with Groq AI (Llama 3.3 70B)
 *     tags: [Meetings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Meeting MongoDB ObjectId
 *     responses:
 *       200:
 *         description: AI analysis results with summary, action items, decisions, and follow-ups
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         summary:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               text: { type: string }
 *                               citations: { type: array }
 *                         actionItems:
 *                           type: array
 *                         decisions:
 *                           type: array
 *                         followUps:
 *                           type: array
 *       404:
 *         description: Meeting not found
 *       502:
 *         description: AI generation error
 */
router.post('/:id/analyze', authenticate, getMeetingValidator, validate, analyzeMeeting);

module.exports = router;
