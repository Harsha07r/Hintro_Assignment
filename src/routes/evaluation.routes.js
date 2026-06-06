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
    email: 'harshaalapati1324@gmail.com',
    repositoryUrl: 'https://github.com/Harsha07r/Hintro_Assignment',
    deployedUrl: 'https://meeting-intelligence-service-bnga.onrender.com',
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
