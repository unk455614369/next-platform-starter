const express = require('express');
const router = express.Router();
const { MoodEntry } = require('../db');
const { analyzeSentiment } = require('../services/ml');
const { generateAnonymizedKey } = require('../utils/anonymization');
const { broadcast } = require('../websocket');

router.post('/', async (req, res, next) => {
  try {
    const { moodEmoji, text, lat, lon } = req.body;
    
    if (!moodEmoji || lat === undefined || lon === undefined) {
      return res.status(400).json({ error: 'moodEmoji, lat, and lon are required' });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    
    // Analyze sentiment if text provided
    let sentiment = undefined;
    if (text && text.trim()) {
      try {
        sentiment = await analyzeSentiment(text);
      } catch (error) {
        console.error('Sentiment analysis failed:', error);
        // Continue without sentiment
      }
    }
    
    // Generate anonymized key
    const anonymizedKey = generateAnonymizedKey(latitude, longitude);
    
    // Create mood entry
    const entry = new MoodEntry({
      userId: null, // Anonymous for MVP
      geo: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      emoji: moodEmoji,
      text: text || undefined,
      sentiment,
      anonymizedKey,
      createdAt: new Date(),
    });
    
    await entry.save();
    
    // Broadcast mood update via WebSocket
    broadcast({
      type: 'mood',
      data: {
        geo: entry.geo,
        emoji: moodEmoji,
        moodIndex: sentiment?.score || 0.5,
      },
    });
    
    res.status(201).json({
      entryId: entry._id,
      sentiment,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
