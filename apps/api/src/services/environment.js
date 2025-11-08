const axios = require('axios');

/**
 * Fetch environment data from external APIs or generate mock data
 */
async function fetchEnvironmentData(lat, lon) {
  const dataMode = process.env.DATA_MODE || 'mock';
  
  if (dataMode === 'mock') {
    return generateMockEnvironmentData(lat, lon);
  }
  
  // In live mode, fetch from real APIs
  try {
    const [temp, aqi] = await Promise.all([
      fetchTemperature(lat, lon),
      fetchAQI(lat, lon),
    ]);
    
    // Green cover would come from satellite data (mock for now)
    const greenCover = generateMockGreenCover(lat, lon);
    
    return {
      temp,
      aqi,
      greenCover,
      source: 'openweathermap',
    };
  } catch (error) {
    console.error('Failed to fetch live data, falling back to mock:', error);
    return generateMockEnvironmentData(lat, lon);
  }
}

async function fetchTemperature(lat, lon) {
  const apiKey = process.env.OWM_API_KEY;
  if (!apiKey) {
    throw new Error('OWM_API_KEY not configured');
  }
  
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const response = await axios.get(url);
  return response.data.main.temp;
}

async function fetchAQI(lat, lon) {
  const apiKey = process.env.WAQI_API_KEY;
  if (!apiKey) {
    throw new Error('WAQI_API_KEY not configured');
  }
  
  const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${apiKey}`;
  const response = await axios.get(url);
  return response.data.data.aqi;
}

function generateMockEnvironmentData(lat, lon) {
  // Generate realistic mock data based on location
  const latAbs = Math.abs(lat);
  
  // Temperature: warmer near equator
  const baseTemp = 30 - (latAbs * 0.5);
  const temp = baseTemp + (Math.random() - 0.5) * 10;
  
  // AQI: higher in urban areas (simplified)
  const aqi = 50 + Math.random() * 100;
  
  // Green cover: higher away from equator (simplified)
  const greenCover = Math.min(100, 30 + (latAbs * 1.5) + Math.random() * 20);
  
  return {
    temp: Math.round(temp * 10) / 10,
    aqi: Math.round(aqi),
    greenCover: Math.round(greenCover),
    source: 'mock',
  };
}

function generateMockGreenCover(lat, lon) {
  const latAbs = Math.abs(lat);
  return Math.min(100, Math.round(30 + (latAbs * 1.5) + Math.random() * 20));
}

module.exports = {
  fetchEnvironmentData,
};
