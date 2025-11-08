"""
GaiaMind ML Service
Provides sentiment analysis, correlation, and recommendation endpoints
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import logging
from datetime import datetime

from services.sentiment import analyze_sentiment
from services.correlation import calculate_correlations
from services.recommender import generate_recommendations

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="GaiaMind ML Service",
    description="Machine Learning endpoints for sentiment analysis and environmental correlations",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response Models

class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    score: float
    label: str

class EnvDataPoint(BaseModel):
    timestamp: datetime
    temp: float
    aqi: float
    greenCover: float

class MoodDataPoint(BaseModel):
    timestamp: datetime
    moodIndex: float

class CorrelationRequest(BaseModel):
    envSeries: List[EnvDataPoint]
    moodSeries: List[MoodDataPoint]

class TopSignal(BaseModel):
    factor: str
    correlation: float
    interpretation: str

class CorrelationResponse(BaseModel):
    correlations: Dict[str, float]
    topSignals: List[TopSignal]

class EnvContext(BaseModel):
    temp: float
    aqi: float
    greenCover: float

class RecommendContext(BaseModel):
    lat: float
    lon: float
    env: EnvContext
    moodIndex: float
    history: Optional[List[Any]] = None

class RecommendRequest(BaseModel):
    context: RecommendContext

class Recommendation(BaseModel):
    id: str
    title: str
    description: str
    impact: int
    eta: str
    category: str

class RecommendResponse(BaseModel):
    recommendations: List[Recommendation]

# Routes

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ml",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/ml/sentiment/analyze", response_model=SentimentResponse)
async def sentiment_analyze(request: SentimentRequest):
    """
    Analyze sentiment of text using HuggingFace transformer
    Returns score from -1 (negative) to 1 (positive)
    """
    try:
        result = analyze_sentiment(request.text)
        return result
    except Exception as e:
        logger.error(f"Sentiment analysis failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ml/correlate/env-mood", response_model=CorrelationResponse)
async def correlate_env_mood(request: CorrelationRequest):
    """
    Calculate correlations between environmental factors and mood
    Returns Pearson correlation coefficients and interpretations
    """
    try:
        result = calculate_correlations(request.envSeries, request.moodSeries)
        return result
    except Exception as e:
        logger.error(f"Correlation calculation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ml/recommend", response_model=RecommendResponse)
async def recommend(request: RecommendRequest):
    """
    Generate action recommendations based on context
    Uses rule-based ML approach for MVP
    """
    try:
        result = generate_recommendations(request.context)
        return result
    except Exception as e:
        logger.error(f"Recommendation generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
