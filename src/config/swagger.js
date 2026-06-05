const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Meeting Intelligence Service API',
      version: '1.0.0',
      description: 'Production-quality backend service for meeting intelligence with AI-powered analysis, action item tracking, and automated reminders.',
      contact: {
        name: 'Harsha',
        email: 'tricor.claude@gmail.com',
      },
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production'
          ? process.env.DEPLOYED_URL || 'https://meeting-intelligence.onrender.com'
          : `http://localhost:${process.env.PORT || 3000}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from /api/auth/login',
        },
      },
      schemas: {
        SuccessResponse: {
          type: 'object',
          properties: {
            traceId: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            traceId: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string', example: 'VALIDATION_ERROR' },
                message: { type: 'string', example: 'Invalid input data' },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/docs/*.js'],
};

module.exports = swaggerJsdoc(options);
