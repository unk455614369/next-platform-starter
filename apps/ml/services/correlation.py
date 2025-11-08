"""
Calculate correlations between environmental factors and mood
"""

import numpy as np
from scipy.stats import pearsonr
import logging

logger = logging.getLogger(__name__)

def calculate_correlations(env_series, mood_series) -> dict:
    """
    Calculate Pearson correlations between environmental factors and mood
    """
    if len(env_series) == 0 or len(mood_series) == 0:
        return {
            "correlations": {"temp": 0.0, "aqi": 0.0, "greenCover": 0.0},
            "topSignals": []
        }
    
    # Align time series (simplified - assumes same length and order)
    min_len = min(len(env_series), len(mood_series))
    env_series = env_series[:min_len]
    mood_series = mood_series[:min_len]
    
    # Extract arrays
    temps = np.array([e.temp for e in env_series])
    aqis = np.array([e.aqi for e in env_series])
    green_covers = np.array([e.greenCover for e in env_series])
    mood_indices = np.array([m.moodIndex for m in mood_series])
    
    # Calculate correlations
    correlations = {}
    
    try:
        if len(temps) > 1 and np.std(temps) > 0 and np.std(mood_indices) > 0:
            corr, _ = pearsonr(temps, mood_indices)
            correlations['temp'] = round(float(corr), 3)
        else:
            correlations['temp'] = 0.0
    except:
        correlations['temp'] = 0.0
    
    try:
        if len(aqis) > 1 and np.std(aqis) > 0 and np.std(mood_indices) > 0:
            corr, _ = pearsonr(aqis, mood_indices)
            correlations['aqi'] = round(float(corr), 3)
        else:
            correlations['aqi'] = 0.0
    except:
        correlations['aqi'] = 0.0
    
    try:
        if len(green_covers) > 1 and np.std(green_covers) > 0 and np.std(mood_indices) > 0:
            corr, _ = pearsonr(green_covers, mood_indices)
            correlations['greenCover'] = round(float(corr), 3)
        else:
            correlations['greenCover'] = 0.0
    except:
        correlations['greenCover'] = 0.0
    
    # Identify top signals
    top_signals = []
    
    for factor, corr in correlations.items():
        if abs(corr) > 0.3:  # Significant correlation threshold
            interpretation = interpret_correlation(factor, corr)
            top_signals.append({
                "factor": factor,
                "correlation": corr,
                "interpretation": interpretation
            })
    
    # Sort by absolute correlation
    top_signals.sort(key=lambda x: abs(x['correlation']), reverse=True)
    
    return {
        "correlations": correlations,
        "topSignals": top_signals
    }

def interpret_correlation(factor: str, correlation: float) -> str:
    """Generate human-readable interpretation of correlation"""
    
    factor_names = {
        'temp': 'temperature',
        'aqi': 'air quality index',
        'greenCover': 'green cover'
    }
    
    factor_name = factor_names.get(factor, factor)
    
    if abs(correlation) < 0.3:
        return f"Weak relationship between {factor_name} and mood"
    
    strength = "moderate" if abs(correlation) < 0.7 else "strong"
    direction = "positive" if correlation > 0 else "negative"
    
    interpretations = {
        ('temp', 'positive'): f"Higher temperatures are associated with better mood ({strength} correlation)",
        ('temp', 'negative'): f"Higher temperatures are associated with worse mood ({strength} correlation)",
        ('aqi', 'positive'): f"Higher air pollution is associated with better mood ({strength} correlation) - unusual pattern",
        ('aqi', 'negative'): f"Higher air pollution is associated with worse mood ({strength} correlation)",
        ('greenCover', 'positive'): f"More green space is associated with better mood ({strength} correlation)",
        ('greenCover', 'negative'): f"More green space is associated with worse mood ({strength} correlation) - unusual pattern",
    }
    
    return interpretations.get((factor, direction), f"{strength.capitalize()} {direction} correlation with {factor_name}")
