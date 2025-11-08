const express = require('express');
const router = express.Router();
const { MoodEntry } = require('../db');

router.get('/aggregate', async (req, res, next) => {
  try {
    const { bbox } = req.query;
    
    if (!bbox) {
      return res.status(400).json({ error: 'bbox is required (format: minLon,minLat,maxLon,maxLat)' });
    }
    
    const coords = bbox.split(',').map(parseFloat);
    if (coords.length !== 4 || coords.some(isNaN)) {
      return res.status(400).json({ error: 'Invalid bbox format' });
    }
    
    const [minLon, minLat, maxLon, maxLat] = coords;
    
    // Query mood entries in bounding box from last 24 hours
    const oneDayAgo = new Date(Date.now() - 86400000);
    
    const entries = await MoodEntry.find({
      geo: {
        $geoWithin: {
          $box: [
            [minLon, minLat],
            [maxLon, maxLat],
          ],
        },
      },
      createdAt: { $gte: oneDayAgo },
    });
    
    if (entries.length === 0) {
      return res.json({
        moodIndex: 0.5,
        histogram: {},
        lastUpdated: new Date(),
      });
    }
    
    // Calculate mood index (average sentiment)
    const sentimentScores = entries
      .filter(e => e.sentiment?.score !== undefined)
      .map(e => e.sentiment.score);
    
    const avgSentiment = sentimentScores.length > 0
      ? sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length
      : 0;
    
    // Normalize to 0-1 (sentiment is -1 to 1)
    const moodIndex = (avgSentiment + 1) / 2;
    
    // Build emoji histogram
    const histogram = {};
    entries.forEach(entry => {
      histogram[entry.emoji] = (histogram[entry.emoji] || 0) + 1;
    });
    
    res.json({
      moodIndex,
      histogram,
      lastUpdated: new Date(),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
