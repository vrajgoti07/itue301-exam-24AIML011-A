// backend/middleware/requestLogger.js

// Global request logger registered FIRST in app.js
// Uses process.hrtime.bigint() and res.on('finish') to record exact status and latency
const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  // 'finish' fires right after the response headers and body have been sent to the client
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1e6;
    console.log(`[${req.method}] ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(2)} ms`);
  });

  next();
};

module.exports = requestLogger;
