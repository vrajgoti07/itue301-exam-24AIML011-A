// // backend/middleware/errorHandler.js

// // Global Express error handler registered LAST in app.js
// // Maps internal Mongoose/JWT errors to clean HTTP status codes without leaking stack traces
// const errorHandler = (err, req, res, _next) => {
//   // 1. Mongoose schema validation error
//   if (err.name === 'ValidationError') {
//     const errors = Object.values(err.errors).map((e) => e.message);
//     return res.status(400).json({
//       success: false,
//       message: 'Validation failed',
//       errors,
//     });
//   }

//   // 2. MongoDB duplicate unique key error (e.g., email or trackingId already exists)
//   if (err.code === 11000) {
//     const duplicateField = err.keyPattern ? Object.keys(err.keyPattern)[0] : '';
//     const message =
//       duplicateField === 'email'
//         ? 'Email already registered'
//         : duplicateField === 'trackingId'
//           ? 'Tracking ID already exists'
//           : 'Duplicate value already exists';

//     return res.status(409).json({
//       success: false,
//       message,
//     });
//   }

//   // 3. Mongoose CastError (invalid MongoDB ObjectId format)
//   if (err.name === 'CastError') {
//     return res.status(400).json({
//       success: false,
//       message: 'Invalid id',
//     });
//   }

//   // 4. JWT authentication errors
//   if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
//     return res.status(401).json({
//       success: false,
//       message: err.name === 'TokenExpiredError' ? 'Token expired. Please log in again.' : 'Invalid token.',
//     });
//   }

//   // 5. Fallback for unexpected errors: log stack server-side only, hide details from client
//   console.error('[ERROR]', err.stack || err);
//   return res.status(500).json({
//     success: false,
//     message: 'Internal server error',
//   });
// };

// module.exports = errorHandler;

module.exports = (err, req, res, next) => {
  console.error('[ERROR]', err.name, err.code || '', err.message);

  // Duplicate key (e.g. email already registered)
  if (err.code === 11000 || err.code === 11001) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field} already registered`,
    });
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  // Invalid ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id' });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : 'Internal server error',
  });
};
