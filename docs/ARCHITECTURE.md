# GaiaMind Architecture

## System Overview

GaiaMind is a microservices-based platform designed for scalability, maintainability, and privacy-first operation.

## Architecture Diagram

```mermaid
graph TB
    User[User Browser] --> Web[Web App<br/>Next.js:3000]
    Web --> API[API Server<br/>Express:8080]
    Web -.WebSocket.-> API
    API --> ML[ML Service<br/>FastAPI:8000]
    API --> Mongo[(MongoDB<br/>:27017)]
    API --> Redis[(Redis<br/>:6379)]
    ML --> HF[HuggingFace<br/>Models]
    
    style Web fill:#4ade80
    style API fill:#60a5fa
    style ML fill:#f472b6
    style Mongo fill:#fbbf24
    style Redis fill:#fb923c
```

## Service Responsibilities

### Web Application (Next.js)
**Port**: 3000  
**Tech**: Next.js 14, React, Three.js, Tailwind CSS

**Responsibilities**:
- Server-side rendering for SEO and performance
- Three.js 3D globe visualization
- Real-time WebSocket client
- Responsive UI with shadcn/ui components
- Client-side state management

**Key Features**:
- 6 main pages (Earth, Pulse, Actions, Mentor, Ethics, Profile)
- Real-time vitals updates via WebSocket
- Interactive 3D globe with data layers
- Mood input with emoji selection
- Action cards with completion tracking

### API Server (Express)
**Port**: 8080  
**Tech**: Node.js, Express, WebSocket, Mongoose

**Responsibilities**:
- RESTful API endpoints
- WebSocket server for real-time updates
- Business logic orchestration
- Data validation and sanitization
- Authentication (future)
- Rate limiting (future)

**Endpoints**:
- `/api/v1/healthz` - Health check
- `/api/v1/env/current` - Environmental data
- `/api/v1/mood` - Mood submissions
- `/api/v1/pulse/aggregate` - Mood aggregation
- `/api/v1/recommendations` - Action suggestions
- `/api/v1/actions/:id/complete` - Complete action
- `/api/v1/points/me` - User points
- `/api/v1/ethics/traces` - Ethics logs
- `/api/v1/mentor/respond` - AI mentor chat
- `/stream/vitals` - WebSocket endpoint

### ML Service (FastAPI)
**Port**: 8000  
**Tech**: Python, FastAPI, HuggingFace, scikit-learn

**Responsibilities**:
- Sentiment analysis using transformers
- Environmental-mood correlation calculation
- ML-powered recommendations
- Model serving and inference

**Endpoints**:
- `/health` - Health check
- `/ml/sentiment/analyze` - Text sentiment analysis
- `/ml/correlate/env-mood` - Correlation calculation
- `/ml/recommend` - Generate recommendations

**Models**:
- DistilBERT for sentiment (CPU-optimized)
- Pearson/Spearman correlation
- Rule-based recommendation engine

### MongoDB
**Port**: 27017  
**Tech**: MongoDB 7

**Collections**:
- `users` - User accounts
- `moodentries` - Mood check-ins (anonymized)
- `environmentrecords` - Environmental data
- `actionsuggestions` - Recommended actions
- `gaiapointsledger` - Points transactions
- `ethicstraces` - AI decision logs

**Indices**:
- Geospatial (2dsphere) on all location fields
- Time-series indices on timestamps
- Compound indices for common queries

### Redis
**Port**: 6379  
**Tech**: Redis 7

**Usage**:
- Pub/sub for real-time updates
- Session caching (future)
- Rate limiting (future)
- Temporary data storage

## Data Flow

### Mood Submission Flow

```mermaid
sequenceDiagram
    participant User
    participant Web
    participant API
    participant ML
    participant Mongo
    participant Redis
    
    User->>Web: Submit mood + text
    Web->>API: POST /mood
    API->>ML: POST /sentiment/analyze
    ML-->>API: {score, label}
    API->>API: Generate anonymized key
    API->>Mongo: Save MoodEntry
    API->>Redis: Publish mood update
    Redis-->>API: Broadcast to WS clients
    API-->>Web: {entryId, sentiment}
    Web-->>User: Confirmation
```

### Recommendation Flow

```mermaid
sequenceDiagram
    participant User
    participant Web
    participant API
    participant ML
    participant Mongo
    
    User->>Web: Request recommendations
    Web->>API: GET /recommendations?lat=&lon=
    API->>Mongo: Query env + mood data
    Mongo-->>API: Recent data
    API->>API: Build context
    API->>API: Apply rule-based logic
    API->>Mongo: Create EthicsTrace
    API->>Mongo: Save ActionSuggestions
    API-->>Web: {recommendations[]}
    Web-->>User: Display action cards
```

### Real-time Vitals Flow

```mermaid
sequenceDiagram
    participant Web
    participant API
    participant Redis
    
    Web->>API: WebSocket connect
    API-->>Web: Initial vitals
    loop Every 5 seconds
        API->>API: Generate mock vitals
        API->>Redis: Publish vitals
        Redis-->>API: Broadcast
        API-->>Web: Vitals update
        Web->>Web: Update UI
    end
```

## Data Models

### MoodEntry
```typescript
{
  _id: ObjectId,
  userId: ObjectId | null,        // Nullable for anonymous
  geo: {
    type: "Point",
    coordinates: [lon, lat]
  },
  emoji: string,
  text?: string,
  sentiment: {
    score: number,                // -1 to 1
    label: string                 // positive/neutral/negative
  },
  createdAt: Date,
  anonymizedKey: string           // HMAC(geoBucket|day, salt)
}
```

### EnvironmentRecord
```typescript
{
  _id: ObjectId,
  geo: {
    type: "Point",
    coordinates: [lon, lat]
  },
  temp: number,                   // Celsius
  aqi: number,                    // Air Quality Index
  greenCover: number,             // 0-100 percentage
  source: "mock" | "openweathermap" | "waqi",
  recordedAt: Date
}
```

### ActionSuggestion
```typescript
{
  _id: ObjectId,
  geo: {
    type: "Point",
    coordinates: [lon, lat]
  },
  category: "cleanup" | "planting" | "mindfulness" | "water-saving" | "energy" | "community",
  title: string,
  description: string,
  impactScore: number,            // 1-100
  recommendedAt: Date,
  rationaleTraceId: ObjectId
}
```

### EthicsTrace
```typescript
{
  _id: ObjectId,
  inputHash: string,              // SHA256 hash of inputs
  inputSummary: string,           // Human-readable summary
  decisionJSON: object,           // Full decision data
  rationale: string,              // Plain-language explanation
  timestamp: Date
}
```

## Privacy Architecture

### Anonymization Strategy

1. **Geo-bucketing**: Coordinates rounded to ~3km grid
2. **HMAC keys**: `HMAC(geoBucket|dayStamp, SALT)`
3. **Optional user ID**: Mood entries can be fully anonymous
4. **No PII in logs**: Sensitive data never logged

### Data Retention

- Mood entries: 90 days
- Environment records: 30 days
- Ethics traces: 1 year
- User data: Until account deletion

## Scalability Considerations

### Current MVP Limitations
- Single-instance services
- No load balancing
- No CDN
- CPU-only ML inference

### Future Scaling Path

1. **Horizontal scaling**: Multiple API/ML instances behind load balancer
2. **Database sharding**: Geographic sharding for global scale
3. **CDN**: CloudFlare for static assets
4. **GPU inference**: For advanced ML models
5. **Message queue**: RabbitMQ/Kafka for async processing
6. **Caching layer**: Redis cluster for distributed caching

## Security

### Current Implementation
- Helmet.js for HTTP headers
- CORS configuration
- Input validation
- MongoDB injection prevention
- Rate limiting (planned)

### Future Enhancements
- JWT authentication
- API key management
- DDoS protection
- Encryption at rest
- Security audits

## Monitoring & Observability

### Health Checks
- All services expose `/health` or `/healthz`
- Docker health checks configured
- Dependency checks (DB, Redis)

### Logging
- Structured JSON logs
- Log levels: debug, info, warn, error
- Centralized logging (future)

### Metrics (Future)
- Prometheus for metrics collection
- Grafana for visualization
- Custom dashboards for key metrics

## Deployment

### Docker Compose (Current)
- Single-host deployment
- Suitable for development and small-scale production
- Easy setup and teardown

### Kubernetes (Future)
- Multi-node cluster
- Auto-scaling
- Rolling updates
- Service mesh (Istio)

## Technology Choices

### Why Next.js?
- Server-side rendering for SEO
- API routes for BFF pattern
- Excellent developer experience
- Built-in optimization

### Why Express?
- Mature ecosystem
- WebSocket support
- Flexible middleware
- Easy to understand

### Why FastAPI?
- Async Python for ML workloads
- Automatic OpenAPI docs
- Type safety with Pydantic
- Fast performance

### Why MongoDB?
- Geospatial queries (2dsphere)
- Flexible schema for evolving data
- Horizontal scaling capabilities
- Rich query language

### Why Redis?
- Pub/sub for real-time features
- Fast in-memory operations
- Simple data structures
- Widely supported

## Performance Targets

### MVP Targets
- Page load: < 3s
- API response: < 500ms
- WebSocket latency: < 100ms
- ML inference: < 2s

### Future Targets
- Page load: < 1s
- API response: < 200ms
- WebSocket latency: < 50ms
- ML inference: < 500ms

## Disaster Recovery

### Backup Strategy
- MongoDB: Daily automated backups
- Redis: Persistence enabled (AOF)
- Code: Git version control

### Recovery Plan
1. Restore MongoDB from backup
2. Rebuild Redis cache from MongoDB
3. Redeploy services from Docker images
4. Verify data integrity

## Development Workflow

1. Feature branch from `main`
2. Local development with Docker Compose
3. Write tests (unit, integration, E2E)
4. Code review and approval
5. Merge to `main`
6. CI/CD pipeline (future)
7. Deploy to staging
8. Deploy to production

---

This architecture is designed to evolve from MVP to production-scale while maintaining privacy, transparency, and user trust.
