/**
 * AI Mentor service - provides guidance for schools, cities, and communities
 * For MVP, uses rule-based responses. In production, would integrate with LLM.
 */

const mentorKnowledge = {
  schools: [
    'Start a school garden where students can learn about ecosystems and grow food',
    'Implement a waste reduction program with composting and recycling stations',
    'Create a green team of student environmental leaders',
    'Organize nature walks and outdoor learning sessions',
    'Track and reduce school energy consumption as a class project',
  ],
  cities: [
    'Develop urban green corridors connecting parks and natural spaces',
    'Implement smart city sensors for air quality monitoring',
    'Create incentive programs for green building certifications',
    'Establish community composting and urban farming initiatives',
    'Design climate adaptation plans with community input',
  ],
  communities: [
    'Organize regular community clean-up events',
    'Start a tool library to reduce consumption and build connections',
    'Create neighborhood green spaces and pocket parks',
    'Establish a community solar or renewable energy cooperative',
    'Host environmental education workshops and film screenings',
  ],
  general: [
    'Connect environmental action with mental health and wellbeing',
    'Use data visualization to make environmental impacts tangible',
    'Build coalitions across different community groups',
    'Celebrate small wins to maintain momentum',
    'Focus on solutions that address both environmental and social justice',
  ],
};

async function generateMentorResponse(message, context) {
  const messageLower = message.toLowerCase();
  
  // Detect topic
  let topic = 'general';
  if (messageLower.includes('school') || messageLower.includes('student') || messageLower.includes('education')) {
    topic = 'schools';
  } else if (messageLower.includes('city') || messageLower.includes('urban') || messageLower.includes('municipal')) {
    topic = 'cities';
  } else if (messageLower.includes('community') || messageLower.includes('neighborhood') || messageLower.includes('local')) {
    topic = 'communities';
  }
  
  // Get relevant tips
  const tips = mentorKnowledge[topic];
  const selectedTips = tips.slice(0, 3);
  
  // Generate response
  let reply = `Great question! Here are some evidence-based strategies for ${topic}:\n\n`;
  
  selectedTips.forEach((tip, index) => {
    reply += `${index + 1}. ${tip}\n`;
  });
  
  reply += `\nRemember: The most effective environmental actions are those that bring people together and create visible, positive change. `;
  reply += `Start small, measure impact, and celebrate progress with your community.`;
  
  // Add location-specific context if available
  if (context?.lat && context?.lon) {
    reply += `\n\nBased on your location, consider focusing on local environmental priorities and connecting with nearby green spaces.`;
  }
  
  return {
    reply,
    references: [
      'Community-based environmental action research',
      'Urban sustainability best practices',
      'Environmental education frameworks',
    ],
  };
}

module.exports = {
  generateMentorResponse,
};
