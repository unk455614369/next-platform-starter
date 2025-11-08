require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDB } = require('./db');
const { connectRedis } = require('./redis');
const { setupWebSocket } = require('./websocket');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

// Routes
app.use('/api/v1', routes);

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start server
async function start() {
  try {
    // Connect to databases
    await connectDB();
    await connectRedis();
    
    // Start HTTP server
    const server = app.listen(PORT, () => {
      console.log(`🚀 GaiaMind API running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/v1/healthz`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
      console.log(`📡 Data mode: ${process.env.DATA_MODE || 'mock'}`);
    });
    
    // Setup WebSocket
    setupWebSocket(server);
    
    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

module.exports = app;
