// backend/models/Parcel.js
const mongoose = require('mongoose');

// Schema for booked parcels and their delivery lifecycle
const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required'],
      unique: true, // Guarantees no two parcels share a tracking number
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub is required'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
      minlength: [2, 'Destination city must be at least 2 characters'],
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },
    serviceType: {
      type: String,
      enum: {
        values: ['standard', 'express'],
        message: 'Service type must be standard or express',
      },
      default: 'standard',
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required'],
      min: [0, 'Charge cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
        message: 'Status must be booked, in-transit, out-for-delivery, delivered, or cancelled',
      },
      default: 'booked',
    },
  },
  {
    timestamps: true,
    collection: 'Parcel', // Exact collection name required by specification
  }
);

// Compound index speeds up GET /api/v1/parcels/my (filter by customerId + newest first)
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
