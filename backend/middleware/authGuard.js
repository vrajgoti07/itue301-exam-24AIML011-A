// backend/middleware/authGuard.js
const jwt = require('jsonwebtoken');

// Verifies the Bearer JWT from the Authorization header before protected routes run
const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Reject immediately if header is absent or does not follow "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide a Bearer token.',
    });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is missing.',
    });
  }

  try {
    // Verify signature and expiration; attach minimal identity payload to req.user
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    // Pass JsonWebTokenError / TokenExpiredError to errorHandler for consistent 401 JSON
    return next(err);
  }
};

module.exports = authGuard;
