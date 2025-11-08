const express = require('express');
const router = express.Router();
const { ActionSuggestion, GaiaPointsLedger, User } = require('../db');

router.post('/:id/complete', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Find the action
    const action = await ActionSuggestion.findById(id);
    if (!action) {
      return res.status(404).json({ error: 'Action not found' });
    }
    
    // For MVP, create anonymous user or use existing
    // In production, this would use authenticated user
    let user = await User.findOne({ email: 'anonymous@gaiamind.local' });
    if (!user) {
      user = new User({ email: 'anonymous@gaiamind.local' });
      await user.save();
    }
    
    // Calculate points based on category and impact
    const basePoints = {
      cleanup: 50,
      planting: 75,
      mindfulness: 25,
      'water-saving': 40,
      energy: 60,
      community: 100,
    };
    
    const pointsAwarded = Math.floor(
      (basePoints[action.category] || 50) * (action.impactScore / 100)
    );
    
    // Get current total
    const lastEntry = await GaiaPointsLedger.findOne({ userId: user._id })
      .sort({ createdAt: -1 });
    const currentTotal = lastEntry?.totalAfter || 0;
    
    // Create ledger entry
    const ledger = new GaiaPointsLedger({
      userId: user._id,
      actionId: action._id,
      delta: pointsAwarded,
      reason: `Completed: ${action.title}`,
      totalAfter: currentTotal + pointsAwarded,
      createdAt: new Date(),
    });
    
    await ledger.save();
    
    res.json({
      pointsAwarded,
      ledgerId: ledger._id,
      totalAfter: ledger.totalAfter,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
