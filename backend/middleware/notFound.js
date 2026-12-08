// backend/middleware/notFound.js

// Catch-all 404 handler registered AFTER all API routes and BEFORE errorHandler
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = notFound;
