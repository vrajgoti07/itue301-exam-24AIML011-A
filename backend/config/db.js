// backend/config/db.js
const mongoose = require('mongoose');

// Connects Express to MongoDB using the URI stored in .env (never hardcoded)
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing in environment variables');
  }

  // Mongoose manages connection pooling and schema enforcement on top of MongoDB
  const conn = await mongoose.connect(uri);
  console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
};

module.exports = connectDB;
