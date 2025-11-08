const express = require('express');
const router = express.Router();
const { EnvironmentRecord } = require('../db');
const { fetchEnvironmentData } = require('../services/environment');

router.get('/current', async (req, res, next) => {
  try {
    const { lat, lon, radius = 50 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat and lon are required' });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const radiusKm = parseFloat(radius);
    
    if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusKm)) {
      return res.status(400).json({ error: 'Invalid coordinates or radius' });
    }
    
    // Try to get recent data from DB first
    const recentRecord = await EnvironmentRecord.findOne({
      geo: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: radiusKm * 1000, // Convert to meters
        },
      },
      recordedAt: { $gte: new Date(Date.now() - 3600000) }, // Last hour
    }).sort({ recordedAt: -1 });
    
    if (recentRecord) {
      return res.json({
        temp: recentRecord.temp,
        aqi: recentRecord.aqi,
        greenCover: recentRecord.greenCover,
        sources: [recentRecord.source],
        recordedAt: recentRecord.recordedAt,
      });
    }
    
    // Fetch new data
    const envData = await fetchEnvironmentData(latitude, longitude);
    
    // Save to DB
    const record = new EnvironmentRecord({
      geo: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      ...envData,
      recordedAt: new Date(),
    });
    await record.save();
    
    res.json({
      temp: envData.temp,
      aqi: envData.aqi,
      greenCover: envData.greenCover,
      sources: [envData.source],
      recordedAt: record.recordedAt,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
