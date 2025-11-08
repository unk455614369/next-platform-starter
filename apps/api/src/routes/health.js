const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { getClient } = require('../redis');

router.get('/healthz', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        api: 'up',
        mongodb: mongoose.connection.readyState === 1 ? 'up' : 'down',
        redis: 'unknown',
      },
    };
    
    // Check Redis
    try {
      const redis = getClient();
      await redis.ping();
      health.services.redis = 'up';
    } catch (error) {
      health.services.redis = 'down';
    }
    
    const allHealthy = Object.values(health.services).every(s => s === 'up');
    res.status(allHealthy ? 200 : 503).json(health);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
});

module.exports = router;
