const WebSocket = require('ws');
const { getSubscriber } = require('./redis');

let wss = null;
const clients = new Set();

function setupWebSocket(server) {
  wss = new WebSocket.Server({ server, path: '/stream/vitals' });
  
  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.add(ws);
    
    // Send initial vitals
    sendVitals(ws);
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });
  
  // Subscribe to Redis pub/sub for vitals updates
  const subscriber = getSubscriber();
  subscriber.subscribe('vitals-update', (message) => {
    broadcast(message);
  });
  
  // Start mock vitals ticker
  startVitalsTicker();
  
  console.log('✅ WebSocket server ready at /stream/vitals');
}

function sendVitals(ws) {
  const vitals = generateMockVitals();
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(vitals));
  }
}

function broadcast(message) {
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(typeof message === 'string' ? message : JSON.stringify(message));
    }
  });
}

function generateMockVitals() {
  return {
    type: 'vitals',
    data: {
      globalTemp: 15 + Math.random() * 10,
      globalAQI: 50 + Math.random() * 100,
      globalMoodIndex: 0.5 + Math.random() * 0.3,
      activeUsers: Math.floor(100 + Math.random() * 500),
      timestamp: new Date().toISOString(),
    },
  };
}

function startVitalsTicker() {
  // Send vitals update every 5 seconds
  setInterval(() => {
    const vitals = generateMockVitals();
    broadcast(vitals);
  }, 5000);
}

module.exports = {
  setupWebSocket,
  broadcast,
};
