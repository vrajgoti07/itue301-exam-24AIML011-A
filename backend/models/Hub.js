// backend/models/Hub.js
const mongoose = require('mongoose');

// Schema for regional courier dispatch hubs
const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      // Enforces standard 6-digit Indian postal pincodes
      match: [/^\d{6}$/, 'Pincode must be a 6-digit number'],
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'Hub', // Exact collection name required by specification
  }
);

module.exports = mongoose.model('Hub', hubSchema);
