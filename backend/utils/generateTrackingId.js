// backend/utils/generateTrackingId.js

/**
 * Generates a unique-looking tracking ID in the format "SP" + epoch ms + 4 random digits.
 * Example: SP17336480001234821
 */
function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000); // 1000..9999
  return `SP${timestamp}${randomDigits}`;
}

module.exports = generateTrackingId;
