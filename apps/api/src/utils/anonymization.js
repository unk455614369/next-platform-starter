const crypto = require('crypto');

const SALT = process.env.ANONYMIZATION_SALT || 'gaiamind_default_salt_change_me';
const GEO_BUCKET_PRECISION = 0.027; // ~3km

/**
 * Generate anonymized key for mood data aggregation
 * Uses geo-bucketing and date to create privacy-preserving identifier
 */
function generateAnonymizedKey(lat, lon) {
  // Bucket coordinates to ~3km grid
  const bucketedLat = Math.floor(lat / GEO_BUCKET_PRECISION) * GEO_BUCKET_PRECISION;
  const bucketedLon = Math.floor(lon / GEO_BUCKET_PRECISION) * GEO_BUCKET_PRECISION;
  
  // Get day stamp (YYYY-MM-DD)
  const dayStamp = new Date().toISOString().split('T')[0];
  
  // Create HMAC
  const data = `${bucketedLat},${bucketedLon}|${dayStamp}`;
  const hmac = crypto.createHmac('sha256', SALT);
  hmac.update(data);
  
  return hmac.digest('hex');
}

/**
 * Bucket a coordinate to privacy grid
 */
function bucketCoordinate(coord) {
  return Math.floor(coord / GEO_BUCKET_PRECISION) * GEO_BUCKET_PRECISION;
}

module.exports = {
  generateAnonymizedKey,
  bucketCoordinate,
};
