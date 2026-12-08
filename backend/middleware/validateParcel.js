// backend/middleware/validateParcel.js

// Validates POST /api/v1/parcels request body BEFORE making any database queries
// Saves DB round-trips by catching malformed inputs early
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};
  const errors = [];

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('Destination city is required and must be a non-empty string.');
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || !Number.isFinite(weightKg) || weightKg <= 0) {
    errors.push('Weight (weightKg) is required and must be a number greater than 0.');
  }

  // serviceType is optional (defaults to 'standard'), but if provided must be valid
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    errors.push("Service type must be either 'standard' or 'express'.");
  }

  if (!originHubId || (typeof originHubId === 'string' && originHubId.trim().length === 0)) {
    errors.push('Origin hub (originHubId) is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  return next();
};

module.exports = validateParcel;
