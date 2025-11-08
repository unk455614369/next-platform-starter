const express = require('express');
const router = express.Router();
const { generateMentorResponse } = require('../services/mentor');

router.post('/respond', async (req, res, next) => {
  try {
    const { message, context } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }
    
    const response = await generateMentorResponse(message, context);
    
    res.json(response);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
