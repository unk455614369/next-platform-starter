# GaiaMind MVP

**Real-time Earth Health & Emotional Pulse Platform**

GaiaMind connects environmental data with collective human emotion to drive meaningful climate action. This MVP demonstrates privacy-first AI, transparent decision-making, and community-powered environmental monitoring.

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 22+ (for local development)
- Python 3.11+ (for local ML development)

### Run with Docker (Recommended)

```bash
# 1. Clone and navigate to project
cd gaiamind

# 2. Copy environment file
cp .env.example .env

# 3. Start all services
make up

# 4. Wait for services to be healthy (~2 minutes)
# Web app will be available at http://localhost:3000
# API at http://localhost:8080
# ML service at http://localhost:8000

# 5. Seed demo data
make seed
```

That's it! Open http://localhost:3000 to see GaiaMind in action.

### Available Commands

```bash
make up          # Start all services
make down        # Stop all services
make logs        # View logs
make seed        # Seed database with demo data
make test        # Run all tests
make ps          # Show service status
make clean       # Clean up everything
```

## 🏗️ Architecture

GaiaMind is a microservices architecture with 5 main services:

1. **Web** (Next.js 14) - Frontend with Three.js globe visualization
2. **API** (Node.js/Express) - REST API + WebSocket server
3. **ML** (FastAPI/Python) - Sentiment analysis & correlations
4. **MongoDB** - Primary data store
5. **Redis** - Pub/sub & caching

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed diagrams and data flow.

## 📊 Features

### 🌍 Earth Health Map
- Real-time 3D globe with environmental data layers
- Temperature, AQI, green cover, and mood overlays
- WebSocket-powered live updates

### 💭 Emotional Pulse
- Anonymous mood check-ins with sentiment analysis
- Community mood aggregation and heatmaps
- Privacy-preserving geo-bucketing

### 🎯 Action Recommendations
- ML-powered personalized suggestions
- Categories: cleanup, planting, mindfulness, water-saving, energy, community
- Impact scoring and completion tracking

### 🤖 AI Mentor
- Guidance for schools, cities, and communities
- Evidence-based environmental strategies
- Context-aware responses

### 🔍 Ethics Dashboard
- Transparent AI decision logging
- Explainable recommendation rationale
- Full audit trail of inputs and outputs

### 🏆 Gaia Points & Gamification
- Earn points for completing actions
- Badges and achievements
- Community leaderboards (coming soon)

## 🔐 Privacy & Ethics

GaiaMind is built with **privacy-by-design**:

- **Anonymized mood data**: No PII stored with emotional check-ins
- **Geo-bucketing**: Coordinates rounded to ~3km grid
- **Ethics traces**: Every AI decision is logged and explainable
- **Data mode toggle**: Run entirely offline with mock data

See [PRIVACY_ETHICS.md](./PRIVACY_ETHICS.md) for full details.

## 🔄 Data Modes

### Mock Mode (Default)
```bash
DATA_MODE=mock
```
- No external API calls
- Generated realistic data
- Perfect for development and demos
- Works completely offline

### Live Mode
```bash
DATA_MODE=live
OWM_API_KEY=your_openweathermap_key
WAQI_API_KEY=your_waqi_key
```
- Fetches real environmental data
- OpenWeatherMap for temperature
- World Air Quality Index for AQI
- Requires API keys (free tier available)

## 🧪 Testing

```bash
# Run all tests
make test

# Individual test suites
cd apps/api && npm test        # API tests
cd apps/ml && pytest           # ML tests
cd apps/web && npm run test:e2e # E2E tests
```

## 📚 API Documentation

See [API_CONTRACT.md](./API_CONTRACT.md) for:
- Complete REST API reference
- WebSocket protocol
- Request/response examples
- Error handling

## 🛠️ Development

### Local Development (without Docker)

```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Redis
redis-server

# Terminal 3: ML Service
cd apps/ml
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 4: API
cd apps/api
npm install
npm run dev

# Terminal 5: Web
cd apps/web
npm install
npm run dev
```

### Project Structure

```
/apps
  /web               # Next.js frontend
  /api               # Express API
  /ml                # FastAPI ML service
/packages
  /types             # Shared TypeScript types
  /config            # Shared configuration
/infra
  /db                # Database init scripts
  /scripts           # Seed data, utilities
/docs                # Documentation
```

## 🌟 Key Technologies

- **Frontend**: Next.js 14, React, Three.js, Tailwind CSS
- **Backend**: Node.js, Express, WebSocket
- **ML**: FastAPI, HuggingFace Transformers, scikit-learn
- **Data**: MongoDB, Redis
- **Infra**: Docker, Docker Compose

## 🐛 Troubleshooting

### Services won't start
```bash
# Check service status
make ps

# View logs
make logs

# Restart services
make restart
```

### Port conflicts
Edit `.env` to change default ports:
```
WEB_PORT=3001
API_PORT=8081
ML_PORT=8001
```

### Database connection issues
```bash
# Reset database
make down
docker volume rm gaiamind_mongo_data
make up
make seed
```

## 🚧 Roadmap

- [ ] User authentication (OTP/magic link)
- [ ] Mobile app (React Native)
- [ ] Advanced ML models (climate predictions)
- [ ] Community features (groups, events)
- [ ] Integration with more data sources
- [ ] Multi-language support

## 📄 License

MIT License - see LICENSE file

## 🤝 Contributing

Contributions welcome! Please read CONTRIBUTING.md first.

## 📞 Support

- Issues: GitHub Issues
- Discussions: GitHub Discussions
- Email: support@gaiamind.org

---

Built with 💚 for planetary wellbeing
