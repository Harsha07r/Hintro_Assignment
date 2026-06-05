require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');

const traceIdMiddleware = require('./middlewares/traceId');
const requestLogger = require('./middlewares/requestLogger');
const errorHandler = require('./middlewares/errorHandler');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/auth.routes');
const meetingRoutes = require('./routes/meeting.routes');
const actionItemRoutes = require('./routes/actionItem.routes');
const healthRoutes = require('./routes/health.routes');
const evaluationRoutes = require('./routes/evaluation.routes');

const app = express();

// Security headers
app.use(helmet());

// CORS
app.use(cors());

// Body parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Trace ID must come before request logger so traceId token is available
app.use(traceIdMiddleware);
app.use(requestLogger);

// Swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Meeting Intelligence API',
}));

// Routes
app.use('/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/action-items', actionItemRoutes);
app.use('/api/evaluation', evaluationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    traceId: res.locals.traceId,
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
  });
});

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
