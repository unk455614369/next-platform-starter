const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Analyze sentiment of text using ML service
 */
async function analyzeSentiment(text) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/ml/sentiment/analyze`, {
      text,
    }, {
      timeout: 5000,
    });
    
    return response.data;
  } catch (error) {
    console.error('ML sentiment analysis failed:', error.message);
    throw error;
  }
}

/**
 * Get correlation between environment and mood data
 */
async function getCorrelation(envSeries, moodSeries) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/ml/correlate/env-mood`, {
      envSeries,
      moodSeries,
    }, {
      timeout: 10000,
    });
    
    return response.data;
  } catch (error) {
    console.error('ML correlation failed:', error.message);
    throw error;
  }
}

/**
 * Get ML-powered recommendations
 */
async function getMLRecommendations(context) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/ml/recommend`, {
      context,
    }, {
      timeout: 5000,
    });
    
    return response.data;
  } catch (error) {
    console.error('ML recommendations failed:', error.message);
    throw error;
  }
}

module.exports = {
  analyzeSentiment,
  getCorrelation,
  getMLRecommendations,
};
