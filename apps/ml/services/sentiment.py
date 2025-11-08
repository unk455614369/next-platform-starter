"""
Sentiment analysis using HuggingFace transformers
"""

from transformers import pipeline
import logging

logger = logging.getLogger(__name__)

# Initialize sentiment analysis pipeline (cached after first load)
_sentiment_pipeline = None

def get_sentiment_pipeline():
    global _sentiment_pipeline
    if _sentiment_pipeline is None:
        logger.info("Loading sentiment analysis model...")
        _sentiment_pipeline = pipeline(
            "sentiment-analysis",
            model="distilbert-base-uncased-finetuned-sst-2-english"
        )
        logger.info("Sentiment model loaded")
    return _sentiment_pipeline

def analyze_sentiment(text: str) -> dict:
    """
    Analyze sentiment of text
    Returns: { score: float (-1 to 1), label: str }
    """
    if not text or not text.strip():
        return {"score": 0.0, "label": "neutral"}
    
    pipeline = get_sentiment_pipeline()
    
    # Get prediction
    result = pipeline(text[:512])[0]  # Limit to 512 chars for model
    
    # Convert to -1 to 1 scale
    # HuggingFace returns POSITIVE/NEGATIVE with confidence 0-1
    label = result['label']
    confidence = result['score']
    
    if label == 'POSITIVE':
        score = confidence  # 0 to 1
    else:  # NEGATIVE
        score = -confidence  # -1 to 0
    
    # Map to human-readable labels
    if score > 0.3:
        readable_label = "positive"
    elif score < -0.3:
        readable_label = "negative"
    else:
        readable_label = "neutral"
    
    return {
        "score": round(score, 3),
        "label": readable_label
    }
