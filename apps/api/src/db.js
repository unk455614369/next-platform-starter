const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/gaiamind';
    
    await mongoose.connect(uri, {
      authSource: 'admin',
      user: process.env.MONGO_INITDB_ROOT_USERNAME || 'admin',
      pass: process.env.MONGO_INITDB_ROOT_PASSWORD || 'gaiamind_secret_2025',
    });
    
    isConnected = true;
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
}

// Schemas
const UserSchema = new mongoose.Schema({
  email: { type: String, sparse: true, unique: true },
  otpNonce: String,
  createdAt: { type: Date, default: Date.now },
});

const MoodEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  geo: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lon, lat]
  },
  emoji: { type: String, required: true },
  text: String,
  sentiment: {
    score: Number,
    label: String,
  },
  createdAt: { type: Date, default: Date.now },
  anonymizedKey: { type: String, required: true },
});

MoodEntrySchema.index({ geo: '2dsphere' });
MoodEntrySchema.index({ createdAt: -1 });
MoodEntrySchema.index({ anonymizedKey: 1 });

const EnvironmentRecordSchema = new mongoose.Schema({
  geo: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  temp: { type: Number, required: true },
  aqi: { type: Number, required: true },
  greenCover: { type: Number, required: true },
  source: { type: String, enum: ['mock', 'openweathermap', 'waqi', 'satellite'], required: true },
  recordedAt: { type: Date, default: Date.now },
});

EnvironmentRecordSchema.index({ geo: '2dsphere' });
EnvironmentRecordSchema.index({ recordedAt: -1 });

const ActionSuggestionSchema = new mongoose.Schema({
  geo: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  category: { 
    type: String, 
    enum: ['cleanup', 'planting', 'mindfulness', 'water-saving', 'energy', 'community'],
    required: true 
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  impactScore: { type: Number, required: true, min: 1, max: 100 },
  recommendedAt: { type: Date, default: Date.now },
  rationaleTraceId: { type: mongoose.Schema.Types.ObjectId, ref: 'EthicsTrace' },
});

ActionSuggestionSchema.index({ geo: '2dsphere' });
ActionSuggestionSchema.index({ category: 1 });

const GaiaPointsLedgerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  actionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ActionSuggestion' },
  delta: { type: Number, required: true },
  reason: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  totalAfter: { type: Number, required: true },
});

GaiaPointsLedgerSchema.index({ userId: 1, createdAt: -1 });

const EthicsTraceSchema = new mongoose.Schema({
  inputHash: { type: String, required: true },
  inputSummary: { type: String, required: true },
  decisionJSON: { type: mongoose.Schema.Types.Mixed, required: true },
  rationale: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

EthicsTraceSchema.index({ timestamp: -1 });
EthicsTraceSchema.index({ inputHash: 1 });

// Models
const User = mongoose.model('User', UserSchema);
const MoodEntry = mongoose.model('MoodEntry', MoodEntrySchema);
const EnvironmentRecord = mongoose.model('EnvironmentRecord', EnvironmentRecordSchema);
const ActionSuggestion = mongoose.model('ActionSuggestion', ActionSuggestionSchema);
const GaiaPointsLedger = mongoose.model('GaiaPointsLedger', GaiaPointsLedgerSchema);
const EthicsTrace = mongoose.model('EthicsTrace', EthicsTraceSchema);

module.exports = {
  connectDB,
  User,
  MoodEntry,
  EnvironmentRecord,
  ActionSuggestion,
  GaiaPointsLedger,
  EthicsTrace,
};
