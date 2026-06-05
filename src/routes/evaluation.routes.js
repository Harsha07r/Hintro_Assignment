const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /api/evaluation:
 *   get:
 *     summary: Candidate evaluation metadata
 *     tags: [Evaluation]
 *     responses:
 *       200:
 *         description: Evaluation details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
router.get('/', (req, res) => {
  res.status(200).json({
    candidateName: 'Harsha',
    email: 'tricor.claude@gmail.com',
    repositoryUrl: 'https://github.com/harsha/meeting-intelligence-service',
    deployedUrl: process.env.DEPLOYED_URL || 'https://meeting-intelligence.onrender.com',
    externalIntegration: 'Telegram Bot API',
    features: [
      'Authentication',
      'Meeting Management',
      'AI Analysis',
      'Action Items',
      'Overdue Detection',
      'Reminder Scheduler',
    ],
  });
});

module.exports = router;
