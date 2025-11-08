const express = require('express');
const router = express.Router();

// Import route modules
const healthRoutes = require('./health');
const envRoutes = require('./env');
const moodRoutes = require('./mood');
const pulseRoutes = require('./pulse');
const recommendationsRoutes = require('./recommendations');
const actionsRoutes = require('./actions');
const pointsRoutes = require('./points');
const ethicsRoutes = require('./ethics');
const mentorRoutes = require('./mentor');

// Mount routes
router.use('/', healthRoutes);
router.use('/env', envRoutes);
router.use('/mood', moodRoutes);
router.use('/pulse', pulseRoutes);
router.use('/recommendations', recommendationsRoutes);
router.use('/actions', actionsRoutes);
router.use('/points', pointsRoutes);
router.use('/ethics', ethicsRoutes);
router.use('/mentor', mentorRoutes);

module.exports = router;
