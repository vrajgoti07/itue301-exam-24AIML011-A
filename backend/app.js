// backend/app.js
const express = require('express');
const cors = require('cors');

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// 1. Global request logger FIRST so every request (including 404/500) is timed and logged
app.use(requestLogger);

// 2. CORS configured to allow the React frontend and expose the X-Cache response header
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    exposedHeaders: ['X-Cache'],
  })
);

// 3. Parse incoming JSON request bodies
app.use(express.json());

// 4. API v1 routers
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'SwiftParcel API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 5. Catch-all 404 for unknown routes
app.use(notFound);

// 6. Global error handler registered LAST
app.use(errorHandler);

module.exports = app;
