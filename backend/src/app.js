require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { generalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const opportunityRoutes = require('./routes/opportunityRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Mount routes
const apiBase = '/api/v1';

app.use(`${apiBase}/auth`, authRoutes);
app.use(`${apiBase}/profile`, generalLimiter, profileRoutes);
app.use(`${apiBase}/opportunities`, generalLimiter, opportunityRoutes);
app.use(`${apiBase}/recommendations`, generalLimiter, recommendationRoutes);
app.use(`${apiBase}/applications`, generalLimiter, applicationRoutes);
app.use(`${apiBase}/resume`, generalLimiter, resumeRoutes);
app.use(`${apiBase}/notifications`, generalLimiter, notificationRoutes);
app.use(`${apiBase}/dashboard`, generalLimiter, dashboardRoutes);

// Health check endpoint
app.get(`${apiBase}/health`, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot AI API is running',
    environment: process.env.NODE_ENV,
    demoMode: process.env.DEMO_MODE === 'true'
  });
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
