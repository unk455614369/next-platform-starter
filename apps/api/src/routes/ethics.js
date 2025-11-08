const express = require('express');
const router = express.Router();
const { EthicsTrace } = require('../db');

router.get('/traces', async (req, res, next) => {
  try {
    const { limit = 20, after } = req.query;
    
    const query = {};
    if (after) {
      query.timestamp = { $lt: new Date(after) };
    }
    
    const traces = await EthicsTrace.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    
    const total = await EthicsTrace.countDocuments();
    
    res.json({
      traces,
      total,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
