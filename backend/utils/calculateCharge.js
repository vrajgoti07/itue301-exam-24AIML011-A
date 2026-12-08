// backend/utils/calculateCharge.js

/**
 * Computes the parcel shipping charge on the server so clients cannot tamper with prices.
 * Formula: base ₹50 + ₹20/kg; multiplied by 1.5 for express; rounded to nearest rupee.
 */
function calculateCharge(weightKg, serviceType = 'standard') {
  const baseCharge = 50 + 20 * Number(weightKg);
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}

module.exports = calculateCharge;
