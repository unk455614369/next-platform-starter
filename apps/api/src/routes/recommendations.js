const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../services/recommendations');

router.get('/', async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat and lon are required' });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    
    const recommendations = await getRecommendations(latitude, longitude);
    
    res.json({ recommendations });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
