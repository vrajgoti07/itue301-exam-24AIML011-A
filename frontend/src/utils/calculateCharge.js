// frontend/src/utils/calculateCharge.js

/**
 * Shared charge calculation rule (mirrors backend/utils/calculateCharge.js).
 * Formula: base ₹50 + ₹20/kg; multiplied by 1.5 for express; rounded to nearest rupee.
 */
export function calculateCharge(weightKg, serviceType = 'standard') {
  const numericWeight = Number(weightKg);
  if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
    return 0;
  }
  const baseCharge = 50 + 20 * numericWeight;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}
