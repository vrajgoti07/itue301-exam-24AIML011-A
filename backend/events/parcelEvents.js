// backend/events/parcelEvents.js
const EventEmitter = require('events');

// Custom EventEmitter subclass for parcel domain events
class ParcelEvents extends EventEmitter {}

// Export a SINGLE shared instance so controllers emit and listeners listen on the same bus
module.exports = new ParcelEvents();
