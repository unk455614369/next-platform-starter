/**
 * Seed script for GaiaMind database
 * Creates demo users, mood entries, environment records, and action suggestions
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Import models
const User = mongoose.model('User', new mongoose.Schema({
  email: String,
  createdAt: { type: Date, default: Date.now },
}));

const MoodEntry = mongoose.model('MoodEntry', new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  geo: {
    type: { type: String, default: 'Point' },
    coordinates: [Number],
  },
  emoji: String,
  text: String,
  sentiment: {
    score: Number,
    label: String,
  },
  createdAt: Date,
  anonymizedKey: String,
}));

const EnvironmentRecord = mongoose.model('EnvironmentRecord', new mongoose.Schema({
  geo: {
    type: { type: String, default: 'Point' },
    coordinates: [Number],
  },
  temp: Number,
  aqi: Number,
  greenCover: Number,
  source: String,
  recordedAt: Date,
}));

const ActionSuggestion = mongoose.model('ActionSuggestion', new mongoose.Schema({
  geo: {
    type: { type: String, default: 'Point' },
    coordinates: [Number],
  },
  category: String,
  title: String,
  description: String,
  impactScore: Number,
  recommendedAt: Date,
}));

const EthicsTrace = mongoose.model('EthicsTrace', new mongoose.Schema({
  inputHash: String,
  inputSummary: String,
  decisionJSON: mongoose.Schema.Types.Mixed,
  rationale: String,
  timestamp: Date,
}));

// City coordinates for demo data
const cities = [
  { name: 'San Francisco', lat: 37.7749, lon: -122.4194 },
  { name: 'New York', lat: 40.7128, lon: -74.0060 },
  { name: 'London', lat: 51.5074, lon: -0.1278 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
];

const emojis = ['😢', '😟', '😐', '🙂', '😊'];
const sentimentMap = {
  '😢': { score: -0.8, label: 'negative' },
  '😟': { score: -0.4, label: 'negative' },
  '😐': { score: 0.0, label: 'neutral' },
  '🙂': { score: 0.5, label: 'positive' },
  '😊': { score: 0.9, label: 'positive' },
};

const moodTexts = [
  'Feeling worried about climate change',
  'Beautiful day in the park!',
  'Air quality is terrible today',
  'Love seeing all the green spaces',
  'Heat wave is exhausting',
  'Grateful for nature',
  'Concerned about pollution',
  'Enjoying the cool breeze',
];

const actionTemplates = [
  {
    category: 'cleanup',
    title: 'Organize Beach Cleanup',
    description: 'Gather volunteers to remove plastic and debris from local beaches.',
    impactScore: 75,
  },
  {
    category: 'cleanup',
    title: 'Street Litter Collection',
    description: 'Weekly neighborhood cleanup to reduce urban pollution.',
    impactScore: 60,
  },
  {
    category: 'planting',
    title: 'Community Tree Planting',
    description: 'Plant native trees to increase urban canopy and improve air quality.',
    impactScore: 85,
  },
  {
    category: 'planting',
    title: 'Rooftop Garden Initiative',
    description: 'Convert unused rooftops into green spaces for food and biodiversity.',
    impactScore: 70,
  },
  {
    category: 'mindfulness',
    title: 'Nature Meditation Sessions',
    description: 'Weekly guided meditation in parks to connect with nature.',
    impactScore: 40,
  },
  {
    category: 'mindfulness',
    title: 'Eco-Anxiety Support Group',
    description: 'Safe space to discuss climate concerns and build resilience.',
    impactScore: 55,
  },
  {
    category: 'water-saving',
    title: 'Rain Garden Installation',
    description: 'Create gardens that capture and filter stormwater runoff.',
    impactScore: 65,
  },
  {
    category: 'water-saving',
    title: 'Greywater Recycling System',
    description: 'Reuse household water for irrigation and reduce consumption.',
    impactScore: 70,
  },
  {
    category: 'energy',
    title: 'Solar Panel Cooperative',
    description: 'Community-owned solar installation to reduce fossil fuel dependence.',
    impactScore: 90,
  },
  {
    category: 'energy',
    title: 'Energy Audit Program',
    description: 'Free home energy assessments to identify efficiency improvements.',
    impactScore: 60,
  },
  {
    category: 'community',
    title: 'Climate Action Town Hall',
    description: 'Monthly meetings to coordinate local environmental initiatives.',
    impactScore: 80,
  },
  {
    category: 'community',
    title: 'Tool Sharing Library',
    description: 'Reduce consumption by sharing tools and equipment among neighbors.',
    impactScore: 50,
  },
];

async function seed() {
  try {
    console.log('🌱 Starting seed process...');
    
    // Connect to MongoDB
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/gaiamind';
    await mongoose.connect(uri, {
      authSource: 'admin',
      user: process.env.MONGO_INITDB_ROOT_USERNAME || 'admin',
      pass: process.env.MONGO_INITDB_ROOT_PASSWORD || 'gaiamind_secret_2025',
    });
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      MoodEntry.deleteMany({}),
      EnvironmentRecord.deleteMany({}),
      ActionSuggestion.deleteMany({}),
      EthicsTrace.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');
    
    // Create users
    const users = [];
    for (let i = 0; i < 10; i++) {
      const user = new User({
        email: `user${i}@gaiamind.demo`,
        createdAt: new Date(Date.now() - Math.random() * 30 * 86400000),
      });
      await user.save();
      users.push(user);
    }
    console.log(`✅ Created ${users.length} users`);
    
    // Create mood entries
    const moodEntries = [];
    for (let i = 0; i < 500; i++) {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      const sentiment = sentimentMap[emoji];
      
      // Add some randomness to coordinates
      const lat = city.lat + (Math.random() - 0.5) * 0.1;
      const lon = city.lon + (Math.random() - 0.5) * 0.1;
      
      const entry = new MoodEntry({
        userId: Math.random() > 0.3 ? users[Math.floor(Math.random() * users.length)]._id : null,
        geo: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        emoji,
        text: Math.random() > 0.5 ? moodTexts[Math.floor(Math.random() * moodTexts.length)] : undefined,
        sentiment,
        createdAt: new Date(Date.now() - Math.random() * 7 * 86400000),
        anonymizedKey: `anon_${Math.random().toString(36).substring(7)}`,
      });
      await entry.save();
      moodEntries.push(entry);
    }
    console.log(`✅ Created ${moodEntries.length} mood entries`);
    
    // Create environment records
    const envRecords = [];
    for (let i = 0; i < 200; i++) {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const lat = city.lat + (Math.random() - 0.5) * 0.2;
      const lon = city.lon + (Math.random() - 0.5) * 0.2;
      
      const record = new EnvironmentRecord({
        geo: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        temp: 10 + Math.random() * 25,
        aqi: 30 + Math.random() * 150,
        greenCover: 20 + Math.random() * 60,
        source: 'mock',
        recordedAt: new Date(Date.now() - Math.random() * 7 * 86400000),
      });
      await record.save();
      envRecords.push(record);
    }
    console.log(`✅ Created ${envRecords.length} environment records`);
    
    // Create action suggestions
    const actions = [];
    for (const city of cities) {
      for (const template of actionTemplates.slice(0, 4)) {
        const action = new ActionSuggestion({
          geo: {
            type: 'Point',
            coordinates: [city.lon, city.lat],
          },
          category: template.category,
          title: `${template.title} - ${city.name}`,
          description: template.description,
          impactScore: template.impactScore,
          recommendedAt: new Date(Date.now() - Math.random() * 3 * 86400000),
        });
        await action.save();
        actions.push(action);
      }
    }
    console.log(`✅ Created ${actions.length} action suggestions`);
    
    // Create ethics traces
    const traces = [];
    for (let i = 0; i < 5; i++) {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const trace = new EthicsTrace({
        inputHash: Math.random().toString(36).substring(7),
        inputSummary: `Location: ${city.name}, Temp: ${(15 + Math.random() * 15).toFixed(1)}°C, AQI: ${Math.floor(50 + Math.random() * 100)}`,
        decisionJSON: {
          recommendation: actionTemplates[i].title,
          category: actionTemplates[i].category,
          impact: actionTemplates[i].impactScore,
        },
        rationale: `Recommended based on environmental conditions and community needs in ${city.name}`,
        timestamp: new Date(Date.now() - Math.random() * 2 * 86400000),
      });
      await trace.save();
      traces.push(trace);
    }
    console.log(`✅ Created ${traces.length} ethics traces`);
    
    console.log('🎉 Seed completed successfully!');
    console.log(`
Summary:
- ${users.length} users
- ${moodEntries.length} mood entries
- ${envRecords.length} environment records
- ${actions.length} action suggestions
- ${traces.length} ethics traces
    `);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
