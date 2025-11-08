// MongoDB initialization script
// This runs when the container first starts

db = db.getSiblingDB('gaiamind');

// Create collections
db.createCollection('users');
db.createCollection('moodentries');
db.createCollection('environmentrecords');
db.createCollection('actionsuggestions');
db.createCollection('gaiapointsledger');
db.createCollection('ethicstraces');

// Create indices for performance and uniqueness

// Users
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
db.users.createIndex({ createdAt: -1 });

// MoodEntries
db.moodentries.createIndex({ 'geo.coordinates': '2dsphere' });
db.moodentries.createIndex({ createdAt: -1 });
db.moodentries.createIndex({ anonymizedKey: 1 });
db.moodentries.createIndex({ userId: 1, createdAt: -1 });

// EnvironmentRecords
db.environmentrecords.createIndex({ 'geo.coordinates': '2dsphere' });
db.environmentrecords.createIndex({ recordedAt: -1 });
db.environmentrecords.createIndex({ 'geo.coordinates': '2dsphere', recordedAt: -1 });

// ActionSuggestions
db.actionsuggestions.createIndex({ 'geo.coordinates': '2dsphere' });
db.actionsuggestions.createIndex({ category: 1 });
db.actionsuggestions.createIndex({ recommendedAt: -1 });

// GaiaPointsLedger
db.gaiapointsledger.createIndex({ userId: 1, createdAt: -1 });
db.gaiapointsledger.createIndex({ actionId: 1 });

// EthicsTraces
db.ethicstraces.createIndex({ timestamp: -1 });
db.ethicstraces.createIndex({ inputHash: 1 });

print('GaiaMind database initialized with collections and indices');
