// backend/models/Customer.js
const mongoose = require('mongoose');

// Schema for users of SwiftParcel (customers, delivery agents, and admins)
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // Creates a unique index in MongoDB (triggers code 11000 on duplicate)
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never returned in queries unless explicitly requested with .select('+password')
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\d{10}$/, 'Phone number must be exactly 10 digits'],
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'agent', 'admin'],
        message: 'Role must be customer, agent, or admin',
      },
      default: 'customer',
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
    collection: 'Customer', // Exact collection name required by specification
  }
);

module.exports = mongoose.model('Customer', customerSchema);
