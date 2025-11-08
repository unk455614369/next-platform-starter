// Shared TypeScript types for GaiaMind

export interface User {
  _id: string;
  email?: string;
  otpNonce?: string;
  createdAt: Date;
}

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface MoodEntry {
  _id: string;
  userId?: string | null;
  geo: GeoPoint;
  emoji: string;
  text?: string;
  sentiment?: {
    score: number; // -1 to 1
    label: string;
  };
  createdAt: Date;
  anonymizedKey: string;
}

export interface EnvironmentRecord {
  _id: string;
  geo: GeoPoint;
  temp: number; // Celsius
  aqi: number; // Air Quality Index
  greenCover: number; // 0-100 percentage
  source: 'mock' | 'openweathermap' | 'waqi' | 'satellite';
  recordedAt: Date;
}

export interface ActionSuggestion {
  _id: string;
  geo: GeoPoint;
  category: 'cleanup' | 'planting' | 'mindfulness' | 'water-saving' | 'energy' | 'community';
  title: string;
  description: string;
  impactScore: number; // 1-100
  recommendedAt: Date;
  rationaleTraceId?: string;
}

export interface GaiaPointsLedger {
  _id: string;
  userId: string;
  actionId?: string;
  delta: number;
  reason: string;
  createdAt: Date;
  totalAfter: number;
}

export interface EthicsTrace {
  _id: string;
  inputHash: string;
  inputSummary: string;
  decisionJSON: Record<string, any>;
  rationale: string;
  timestamp: Date;
}

// API Request/Response types

export interface MoodSubmitRequest {
  moodEmoji: string;
  text?: string;
  lat: number;
  lon: number;
}

export interface MoodSubmitResponse {
  entryId: string;
  sentiment?: {
    score: number;
    label: string;
  };
}

export interface EnvCurrentRequest {
  lat: number;
  lon: number;
  radius?: number; // km
}

export interface EnvCurrentResponse {
  temp: number;
  aqi: number;
  greenCover: number;
  sources: string[];
  recordedAt: Date;
}

export interface PulseAggregateRequest {
  bbox: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
}

export interface PulseAggregateResponse {
  moodIndex: number; // 0-1
  histogram: Record<string, number>;
  lastUpdated: Date;
}

export interface RecommendationsRequest {
  lat: number;
  lon: number;
}

export interface RecommendationsResponse {
  recommendations: ActionSuggestion[];
}

export interface ActionCompleteResponse {
  pointsAwarded: number;
  ledgerId: string;
  totalAfter: number;
}

export interface PointsResponse {
  total: number;
  recent: GaiaPointsLedger[];
}

export interface EthicsTracesResponse {
  traces: EthicsTrace[];
  total: number;
}

export interface MentorRequest {
  message: string;
  context?: {
    lat?: number;
    lon?: number;
  };
}

export interface MentorResponse {
  reply: string;
  references?: string[];
}

// ML API types

export interface SentimentAnalyzeRequest {
  text: string;
}

export interface SentimentAnalyzeResponse {
  score: number; // -1 to 1
  label: string;
}

export interface CorrelateRequest {
  envSeries: Array<{
    timestamp: Date;
    temp: number;
    aqi: number;
    greenCover: number;
  }>;
  moodSeries: Array<{
    timestamp: Date;
    moodIndex: number;
  }>;
}

export interface CorrelateResponse {
  correlations: {
    temp: number;
    aqi: number;
    greenCover: number;
  };
  topSignals: Array<{
    factor: string;
    correlation: number;
    interpretation: string;
  }>;
}

export interface MLRecommendRequest {
  context: {
    lat: number;
    lon: number;
    env: {
      temp: number;
      aqi: number;
      greenCover: number;
    };
    moodIndex: number;
    history?: any[];
  };
}

export interface MLRecommendResponse {
  recommendations: Array<{
    id: string;
    title: string;
    description: string;
    impact: number;
    eta: string;
    category: string;
  }>;
}

// WebSocket message types

export interface VitalsUpdate {
  type: 'vitals';
  data: {
    globalTemp: number;
    globalAQI: number;
    globalMoodIndex: number;
    activeUsers: number;
    timestamp: Date;
  };
}

export interface MoodUpdate {
  type: 'mood';
  data: {
    geo: GeoPoint;
    emoji: string;
    moodIndex: number;
  };
}

export type WSMessage = VitalsUpdate | MoodUpdate;
