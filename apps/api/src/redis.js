const redis = require('redis');

let client = null;
let publisher = null;
let subscriber = null;

async function connectRedis() {
  try {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    
    // Main client
    client = redis.createClient({ url });
    await client.connect();
    
    // Publisher for pub/sub
    publisher = client.duplicate();
    await publisher.connect();
    
    // Subscriber for pub/sub
    subscriber = client.duplicate();
    await subscriber.connect();
    
    console.log('✅ Redis connected');
  } catch (error) {
    console.error('❌ Redis connection error:', error);
    throw error;
  }
}

function getClient() {
  if (!client) throw new Error('Redis not connected');
  return client;
}

function getPublisher() {
  if (!publisher) throw new Error('Redis publisher not connected');
  return publisher;
}

function getSubscriber() {
  if (!subscriber) throw new Error('Redis subscriber not connected');
  return subscriber;
}

module.exports = {
  connectRedis,
  getClient,
  getPublisher,
  getSubscriber,
};
