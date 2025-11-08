const { ActionSuggestion, EnvironmentRecord, MoodEntry, EthicsTrace } = require('../db');
const { getMLRecommendations } = require('./ml');
const crypto = require('crypto');

/**
 * Generate action recommendations based on location and context
 */
async function getRecommendations(lat, lon) {
  // Get recent environment data
  const envRecord = await EnvironmentRecord.findOne({
    geo: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        $maxDistance: 50000, // 50km
      },
    },
  }).sort({ recordedAt: -1 });
  
  // Get recent mood data
  const moodEntries = await MoodEntry.find({
    geo: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        $maxDistance: 50000,
      },
    },
    createdAt: { $gte: new Date(Date.now() - 86400000) }, // Last 24h
  }).limit(100);
  
  // Calculate mood index
  const moodIndex = calculateMoodIndex(moodEntries);
  
  // Build context
  const context = {
    lat,
    lon,
    env: envRecord ? {
      temp: envRecord.temp,
      aqi: envRecord.aqi,
      greenCover: envRecord.greenCover,
    } : {
      temp: 20,
      aqi: 75,
      greenCover: 50,
    },
    moodIndex,
  };
  
  // Generate recommendations using rule-based logic
  const recommendations = generateRuleBasedRecommendations(context);
  
  // Create ethics traces for each recommendation
  const recommendationsWithTraces = await Promise.all(
    recommendations.map(async (rec) => {
      const trace = await createEthicsTrace(context, rec);
      
      // Save action suggestion
      const action = new ActionSuggestion({
        geo: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        category: rec.category,
        title: rec.title,
        description: rec.description,
        impactScore: rec.impact,
        rationaleTraceId: trace._id,
        recommendedAt: new Date(),
      });
      
      await action.save();
      
      return {
        ...action.toObject(),
        _id: action._id.toString(),
      };
    })
  );
  
  return recommendationsWithTraces;
}

function calculateMoodIndex(moodEntries) {
  if (moodEntries.length === 0) return 0.5;
  
  const sentimentScores = moodEntries
    .filter(e => e.sentiment?.score !== undefined)
    .map(e => e.sentiment.score);
  
  if (sentimentScores.length === 0) return 0.5;
  
  const avg = sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length;
  return (avg + 1) / 2; // Normalize to 0-1
}

function generateRuleBasedRecommendations(context) {
  const recommendations = [];
  const { env, moodIndex } = context;
  
  // High AQI → air quality actions
  if (env.aqi > 150) {
    recommendations.push({
      category: 'cleanup',
      title: 'Support Local Air Quality Initiative',
      description: 'Join community efforts to reduce air pollution. Plant trees, use public transport, or advocate for clean energy.',
      impact: 85,
      eta: '2-4 weeks',
    });
    
    recommendations.push({
      category: 'mindfulness',
      title: 'Indoor Air Quality Meditation',
      description: 'Practice breathing exercises indoors with air purifiers. Focus on lung health and stress reduction.',
      impact: 40,
      eta: '15 minutes',
    });
  }
  
  // High temperature → cooling and energy actions
  if (env.temp > 30) {
    recommendations.push({
      category: 'energy',
      title: 'Reduce Heat Island Effect',
      description: 'Plant shade trees or create green roofs. Help cool your neighborhood naturally.',
      impact: 70,
      eta: '1-3 months',
    });
    
    recommendations.push({
      category: 'community',
      title: 'Organize Cooling Center',
      description: 'Set up a community space with AC for vulnerable neighbors during heat waves.',
      impact: 90,
      eta: '1 week',
    });
  }
  
  // Low green cover → planting actions
  if (env.greenCover < 30) {
    recommendations.push({
      category: 'planting',
      title: 'Urban Greening Project',
      description: 'Start a community garden or plant native species in public spaces.',
      impact: 80,
      eta: '2-6 months',
    });
  }
  
  // Low mood index → mindfulness and community
  if (moodIndex < 0.4) {
    recommendations.push({
      category: 'mindfulness',
      title: 'Nature Connection Walk',
      description: 'Take a mindful walk in the nearest green space. Notice plants, birds, and natural sounds.',
      impact: 35,
      eta: '30 minutes',
    });
    
    recommendations.push({
      category: 'community',
      title: 'Organize Wellness Circle',
      description: 'Create a support group focused on environmental connection and mental health.',
      impact: 75,
      eta: '2 weeks',
    });
  }
  
  // Always include water-saving (universal)
  recommendations.push({
    category: 'water-saving',
    title: 'Install Rainwater Harvesting',
    description: 'Set up a simple rain barrel system to collect water for plants and reduce runoff.',
    impact: 60,
    eta: '1 day',
  });
  
  // Return top 5 recommendations
  return recommendations.slice(0, 5);
}

async function createEthicsTrace(context, recommendation) {
  const inputSummary = `Location: (${context.lat.toFixed(2)}, ${context.lon.toFixed(2)}), ` +
    `Temp: ${context.env.temp}°C, AQI: ${context.env.aqi}, ` +
    `Green Cover: ${context.env.greenCover}%, Mood Index: ${context.moodIndex.toFixed(2)}`;
  
  const rationale = generateRationale(context, recommendation);
  
  const inputHash = crypto
    .createHash('sha256')
    .update(JSON.stringify(context))
    .digest('hex')
    .substring(0, 16);
  
  const trace = new EthicsTrace({
    inputHash,
    inputSummary,
    decisionJSON: {
      recommendation: recommendation.title,
      category: recommendation.category,
      impact: recommendation.impact,
      factors: {
        temp: context.env.temp,
        aqi: context.env.aqi,
        greenCover: context.env.greenCover,
        moodIndex: context.moodIndex,
      },
    },
    rationale,
    timestamp: new Date(),
  });
  
  await trace.save();
  return trace;
}

function generateRationale(context, recommendation) {
  const { env, moodIndex } = context;
  const factors = [];
  
  if (env.aqi > 150) {
    factors.push(`High air pollution (AQI: ${env.aqi}) indicates urgent need for air quality improvements`);
  }
  
  if (env.temp > 30) {
    factors.push(`Elevated temperature (${env.temp}°C) suggests heat mitigation strategies`);
  }
  
  if (env.greenCover < 30) {
    factors.push(`Low green cover (${env.greenCover}%) indicates need for urban greening`);
  }
  
  if (moodIndex < 0.4) {
    factors.push(`Low community mood index (${moodIndex.toFixed(2)}) suggests mental health support needed`);
  }
  
  const rationale = `Recommended "${recommendation.title}" (${recommendation.category}) based on: ${factors.join('; ')}. ` +
    `Expected impact score: ${recommendation.impact}/100. This action addresses immediate environmental and social needs in the area.`;
  
  return rationale;
}

module.exports = {
  getRecommendations,
};
