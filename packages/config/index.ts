// Shared configuration utilities

export const config = {
  // Geo bucketing for anonymization (approx 3km grid)
  GEO_BUCKET_PRECISION: 0.027, // degrees (~3km at equator)
  
  // Mood emoji to numeric scale mapping
  MOOD_EMOJI_SCALE: {
    '😢': 0.1,
    '😟': 0.3,
    '😐': 0.5,
    '🙂': 0.7,
    '😊': 0.9,
  } as Record<string, number>,
  
  // Action categories and base points
  ACTION_POINTS: {
    cleanup: 50,
    planting: 75,
    mindfulness: 25,
    'water-saving': 40,
    energy: 60,
    community: 100,
  } as Record<string, number>,
  
  // AQI thresholds
  AQI_THRESHOLDS: {
    good: 50,
    moderate: 100,
    unhealthy_sensitive: 150,
    unhealthy: 200,
    very_unhealthy: 300,
  },
  
  // Temperature thresholds (Celsius)
  TEMP_THRESHOLDS: {
    cold: 10,
    comfortable: 25,
    hot: 30,
    extreme: 35,
  },
};

export function bucketGeoCoordinate(coord: number, precision: number = config.GEO_BUCKET_PRECISION): number {
  return Math.floor(coord / precision) * precision;
}

export function getMoodIndexFromEmoji(emoji: string): number {
  return config.MOOD_EMOJI_SCALE[emoji] || 0.5;
}

export function getAQICategory(aqi: number): string {
  if (aqi <= config.AQI_THRESHOLDS.good) return 'good';
  if (aqi <= config.AQI_THRESHOLDS.moderate) return 'moderate';
  if (aqi <= config.AQI_THRESHOLDS.unhealthy_sensitive) return 'unhealthy_sensitive';
  if (aqi <= config.AQI_THRESHOLDS.unhealthy) return 'unhealthy';
  if (aqi <= config.AQI_THRESHOLDS.very_unhealthy) return 'very_unhealthy';
  return 'hazardous';
}

export function getTempCategory(temp: number): string {
  if (temp < config.TEMP_THRESHOLDS.cold) return 'cold';
  if (temp < config.TEMP_THRESHOLDS.comfortable) return 'comfortable';
  if (temp < config.TEMP_THRESHOLDS.hot) return 'moderate';
  if (temp < config.TEMP_THRESHOLDS.extreme) return 'hot';
  return 'extreme';
}
