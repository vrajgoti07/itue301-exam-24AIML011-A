// backend/listeners/notificationListener.js
const parcelEvents = require('../events/parcelEvents');

// Helper returning a Promise that resolves after ms milliseconds (non-blocking delay)
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Always attach an 'error' listener so an unhandled EventEmitter error never crashes Node
parcelEvents.on('error', (err) => {
  console.error('[NOTIFY] EventEmitter error:', err.message);
});

// Background listener for 'parcel-booked' events
// Runs asynchronously AFTER the HTTP 201 response is already sent to the client
parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    console.log(`[NOTIFY] start ${new Date().toISOString()} | Parcel ${trackingId} -> ${destinationCity} (${email})`);

    // Simulate a slow external SMS/email gateway taking 2 seconds
    await delay(2000);

    console.log(`[NOTIFY] done ${new Date().toISOString()} | Notification sent for ${trackingId}`);
  } catch (err) {
    // Catch and log errors locally so background failures never crash the server
    console.error('[NOTIFY] failed:', err.message);
  }
});
