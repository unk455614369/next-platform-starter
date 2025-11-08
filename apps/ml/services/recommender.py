"""
ML-powered recommendation engine
For MVP, uses rule-based logic with environmental thresholds
"""

import logging
import hashlib

logger = logging.getLogger(__name__)

def generate_recommendations(context) -> dict:
    """
    Generate action recommendations based on environmental and mood context
    """
    recommendations = []
    
    env = context.env
    mood_index = context.moodIndex
    
    # Rule-based recommendations
    
    # High AQI rules
    if env.aqi > 150:
        recommendations.append({
            "id": generate_id("aqi_high_cleanup"),
            "title": "Community Air Quality Action",
            "description": "Organize a local initiative to reduce air pollution through tree planting and advocacy for clean energy.",
            "impact": 85,
            "eta": "2-4 weeks",
            "category": "cleanup"
        })
    
    if env.aqi > 100:
        recommendations.append({
            "id": generate_id("aqi_moderate_indoor"),
            "title": "Indoor Air Quality Improvement",
            "description": "Install air purifiers and indoor plants to improve air quality in your home or workplace.",
            "impact": 50,
            "eta": "1-2 days",
            "category": "mindfulness"
        })
    
    # Temperature rules
    if env.temp > 30:
        recommendations.append({
            "id": generate_id("temp_high_cooling"),
            "title": "Urban Heat Island Mitigation",
            "description": "Plant shade trees or create green roofs to naturally cool your neighborhood.",
            "impact": 75,
            "eta": "1-3 months",
            "category": "planting"
        })
        
        recommendations.append({
            "id": generate_id("temp_high_community"),
            "title": "Community Cooling Center",
            "description": "Set up a shared space with cooling for vulnerable community members during heat waves.",
            "impact": 90,
            "eta": "1 week",
            "category": "community"
        })
    
    if env.temp < 10:
        recommendations.append({
            "id": generate_id("temp_low_energy"),
            "title": "Energy Efficiency Upgrade",
            "description": "Improve insulation and seal drafts to reduce heating energy consumption.",
            "impact": 65,
            "eta": "1-2 weeks",
            "category": "energy"
        })
    
    # Green cover rules
    if env.greenCover < 30:
        recommendations.append({
            "id": generate_id("green_low_planting"),
            "title": "Urban Greening Initiative",
            "description": "Start a community garden or plant native species in public spaces to increase green cover.",
            "impact": 80,
            "eta": "2-6 months",
            "category": "planting"
        })
    
    if env.greenCover > 60:
        recommendations.append({
            "id": generate_id("green_high_preserve"),
            "title": "Green Space Preservation",
            "description": "Advocate for protecting existing green spaces and biodiversity in your area.",
            "impact": 70,
            "eta": "Ongoing",
            "category": "community"
        })
    
    # Mood-based rules
    if mood_index < 0.4:
        recommendations.append({
            "id": generate_id("mood_low_nature"),
            "title": "Nature Connection Practice",
            "description": "Take daily mindful walks in green spaces to improve mental health and environmental connection.",
            "impact": 40,
            "eta": "30 minutes daily",
            "category": "mindfulness"
        })
        
        recommendations.append({
            "id": generate_id("mood_low_wellness"),
            "title": "Environmental Wellness Circle",
            "description": "Create a support group focused on eco-anxiety, climate action, and collective wellbeing.",
            "impact": 75,
            "eta": "2 weeks",
            "category": "community"
        })
    
    # Universal recommendations
    recommendations.append({
        "id": generate_id("universal_water"),
        "title": "Rainwater Harvesting System",
        "description": "Install a rain barrel to collect water for plants and reduce stormwater runoff.",
        "impact": 60,
        "eta": "1 day",
        "category": "water-saving"
    })
    
    recommendations.append({
        "id": generate_id("universal_energy"),
        "title": "Renewable Energy Transition",
        "description": "Switch to renewable energy provider or install solar panels if feasible.",
        "impact": 95,
        "eta": "1-6 months",
        "category": "energy"
    })
    
    # Return top 5 recommendations sorted by impact
    recommendations.sort(key=lambda x: x['impact'], reverse=True)
    
    return {
        "recommendations": recommendations[:5]
    }

def generate_id(base: str) -> str:
    """Generate a deterministic ID for a recommendation"""
    return hashlib.md5(base.encode()).hexdigest()[:12]
