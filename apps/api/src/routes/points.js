const express = require('express');
const router = express.Router();
const { GaiaPointsLedger, User } = require('../db');

router.get('/me', async (req, res, next) => {
  try {
    // For MVP, use anonymous user
    let user = await User.findOne({ email: 'anonymous@gaiamind.local' });
    if (!user) {
      return res.json({ total: 0, recent: [] });
    }
    
    // Get recent entries
    const recent = await GaiaPointsLedger.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('actionId');
    
    // Get total
    const lastEntry = recent[0];
    const total = lastEntry?.totalAfter || 0;
    
    res.json({
      total,
      recent,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
