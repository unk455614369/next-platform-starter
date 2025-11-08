# GaiaMind API Contract

## Base URL
```
http://localhost:8080/api/v1
```

## Authentication
Currently no authentication required (MVP). Future versions will use JWT tokens.

## Common Headers
```
Content-Type: application/json
Accept: application/json
```

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message description",
  "code": "ERROR_CODE",
  "details": {}
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## REST API Endpoints

### Health Check

#### `GET /healthz`

Check API health and dependencies.

**Response** `200 OK`:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-08T12:00:00.000Z",
  "services": {
    "api": "up",
    "mongodb": "up",
    "redis": "up"
  }
}
```

---

### Environment Data

#### `GET /env/current`

Get current environmental data for a location.

**Query Parameters**:
- `lat` (required): Latitude
- `lon` (required): Longitude
- `radius` (optional): Search radius in km (default: 50)

**Example Request**:
```
GET /env/current?lat=37.7749&lon=-122.4194&radius=50
```

**Response** `200 OK`:
```json
{
  "temp": 18.5,
  "aqi": 75,
  "greenCover": 45,
  "sources": ["mock"],
  "recordedAt": "2025-11-08T12:00:00.000Z"
}
```

---

### Mood Submissions

#### `POST /mood`

Submit a mood check-in.

**Request Body**:
```json
{
  "moodEmoji": "😊",
  "text": "Beautiful day in the park!",
  "lat": 37.7749,
  "lon": -122.4194
}
```

**Response** `201 Created`:
```json
{
  "entryId": "507f1f77bcf86cd799439011",
  "sentiment": {
    "score": 0.85,
    "label": "positive"
  }
}
```

---

### Pulse Aggregation

#### `GET /pulse/aggregate`

Get aggregated mood data for a region.

**Query Parameters**:
- `bbox` (required): Bounding box as `minLon,minLat,maxLon,maxLat`

**Example Request**:
```
GET /pulse/aggregate?bbox=-122.5,37.7,-122.3,37.8
```

**Response** `200 OK`:
```json
{
  "moodIndex": 0.68,
  "histogram": {
    "😊": 45,
    "🙂": 32,
    "😐": 15,
    "😟": 6,
    "😢": 2
  },
  "lastUpdated": "2025-11-08T12:00:00.000Z"
}
```

---

### Recommendations

#### `GET /recommendations`

Get personalized action recommendations.

**Query Parameters**:
- `lat` (required): Latitude
- `lon` (required): Longitude

**Example Request**:
```
GET /recommendations?lat=37.7749&lon=-122.4194
```

**Response** `200 OK`:
```json
{
  "recommendations": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "geo": {
        "type": "Point",
        "coordinates": [-122.4194, 37.7749]
      },
      "category": "planting",
      "title": "Urban Greening Project",
      "description": "Start a community garden or plant native species in public spaces.",
      "impactScore": 80,
      "recommendedAt": "2025-11-08T12:00:00.000Z",
      "rationaleTraceId": "507f1f77bcf86cd799439012"
    }
  ]
}
```

---

### Action Completion

#### `POST /actions/:id/complete`

Mark an action as completed and award points.

**Path Parameters**:
- `id`: Action ID

**Example Request**:
```
POST /actions/507f1f77bcf86cd799439011/complete
```

**Response** `200 OK`:
```json
{
  "pointsAwarded": 60,
  "ledgerId": "507f1f77bcf86cd799439013",
  "totalAfter": 285
}
```

---

### Points

#### `GET /points/me`

Get current user's points and recent activity.

**Response** `200 OK`:
```json
{
  "total": 285,
  "recent": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "userId": "507f1f77bcf86cd799439010",
      "actionId": "507f1f77bcf86cd799439011",
      "delta": 60,
      "reason": "Completed: Urban Greening Project",
      "createdAt": "2025-11-08T12:00:00.000Z",
      "totalAfter": 285
    }
  ]
}
```

---

### Ethics Traces

#### `GET /ethics/traces`

Get AI decision logs for transparency.

**Query Parameters**:
- `limit` (optional): Number of traces to return (default: 20, max: 100)
- `after` (optional): ISO timestamp for pagination

**Example Request**:
```
GET /ethics/traces?limit=20
```

**Response** `200 OK`:
```json
{
  "traces": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "inputHash": "a3f5b8c2d1e4",
      "inputSummary": "Location: (37.77, -122.42), Temp: 18.5°C, AQI: 75, Green Cover: 45%, Mood Index: 0.68",
      "decisionJSON": {
        "recommendation": "Urban Greening Project",
        "category": "planting",
        "impact": 80,
        "factors": {
          "temp": 18.5,
          "aqi": 75,
          "greenCover": 45,
          "moodIndex": 0.68
        }
      },
      "rationale": "Recommended 'Urban Greening Project' (planting) based on: Low green cover (45%) indicates need for urban greening. Expected impact score: 80/100.",
      "timestamp": "2025-11-08T12:00:00.000Z"
    }
  ],
  "total": 156
}
```

---

### AI Mentor

#### `POST /mentor/respond`

Get guidance from AI mentor.

**Request Body**:
```json
{
  "message": "How can schools reduce their environmental impact?",
  "context": {
    "lat": 37.7749,
    "lon": -122.4194
  }
}
```

**Response** `200 OK`:
```json
{
  "reply": "Great question! Here are some evidence-based strategies for schools:\n\n1. Start a school garden where students can learn about ecosystems and grow food\n2. Implement a waste reduction program with composting and recycling stations\n3. Create a green team of student environmental leaders\n\nRemember: The most effective environmental actions are those that bring people together and create visible, positive change.",
  "references": [
    "Community-based environmental action research",
    "Urban sustainability best practices",
    "Environmental education frameworks"
  ]
}
```

---

## WebSocket API

### Connection

```javascript
const ws = new WebSocket('ws://localhost:8080/stream/vitals')
```

### Message Types

#### Vitals Update

Sent every 5 seconds with global statistics.

```json
{
  "type": "vitals",
  "data": {
    "globalTemp": 15.2,
    "globalAQI": 75,
    "globalMoodIndex": 0.68,
    "activeUsers": 342,
    "timestamp": "2025-11-08T12:00:00.000Z"
  }
}
```

#### Mood Update

Sent when a new mood entry is submitted.

```json
{
  "type": "mood",
  "data": {
    "geo": {
      "type": "Point",
      "coordinates": [-122.4194, 37.7749]
    },
    "emoji": "😊",
    "moodIndex": 0.85
  }
}
```

---

## ML Service API

### Base URL
```
http://localhost:8000/ml
```

### Sentiment Analysis

#### `POST /ml/sentiment/analyze`

Analyze sentiment of text.

**Request Body**:
```json
{
  "text": "I'm feeling worried about climate change"
}
```

**Response** `200 OK`:
```json
{
  "score": -0.45,
  "label": "negative"
}
```

---

### Correlation Analysis

#### `POST /ml/correlate/env-mood`

Calculate correlations between environmental factors and mood.

**Request Body**:
```json
{
  "envSeries": [
    {
      "timestamp": "2025-11-08T00:00:00.000Z",
      "temp": 18.5,
      "aqi": 75,
      "greenCover": 45
    }
  ],
  "moodSeries": [
    {
      "timestamp": "2025-11-08T00:00:00.000Z",
      "moodIndex": 0.68
    }
  ]
}
```

**Response** `200 OK`:
```json
{
  "correlations": {
    "temp": 0.12,
    "aqi": -0.45,
    "greenCover": 0.62
  },
  "topSignals": [
    {
      "factor": "greenCover",
      "correlation": 0.62,
      "interpretation": "More green space is associated with better mood (moderate correlation)"
    },
    {
      "factor": "aqi",
      "correlation": -0.45,
      "interpretation": "Higher air pollution is associated with worse mood (moderate correlation)"
    }
  ]
}
```

---

### ML Recommendations

#### `POST /ml/recommend`

Generate ML-powered recommendations.

**Request Body**:
```json
{
  "context": {
    "lat": 37.7749,
    "lon": -122.4194,
    "env": {
      "temp": 18.5,
      "aqi": 75,
      "greenCover": 45
    },
    "moodIndex": 0.68,
    "history": []
  }
}
```

**Response** `200 OK`:
```json
{
  "recommendations": [
    {
      "id": "a3f5b8c2d1e4",
      "title": "Urban Greening Initiative",
      "description": "Start a community garden or plant native species in public spaces.",
      "impact": 80,
      "eta": "2-6 months",
      "category": "planting"
    }
  ]
}
```

---

## Rate Limiting (Future)

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1699459200
```

---

## Versioning

API version is included in the URL path: `/api/v1/...`

Breaking changes will increment the version number.

---

## CORS

CORS is enabled for all origins in development. Production will restrict to specific domains.

---

## Data Formats

### Dates
All dates are ISO 8601 format: `2025-11-08T12:00:00.000Z`

### Coordinates
GeoJSON format: `[longitude, latitude]`

### Mood Index
Float between 0 and 1, where:
- 0.0-0.3: Negative
- 0.3-0.7: Neutral
- 0.7-1.0: Positive

### Sentiment Score
Float between -1 and 1, where:
- -1.0 to -0.3: Negative
- -0.3 to 0.3: Neutral
- 0.3 to 1.0: Positive

---

## Testing

Use the provided Postman collection or curl examples:

```bash
# Health check
curl http://localhost:8080/api/v1/healthz

# Get environment data
curl "http://localhost:8080/api/v1/env/current?lat=37.7749&lon=-122.4194"

# Submit mood
curl -X POST http://localhost:8080/api/v1/mood \
  -H "Content-Type: application/json" \
  -d '{"moodEmoji":"😊","lat":37.7749,"lon":-122.4194}'
```
