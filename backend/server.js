// backend/server.js
// Load .env variables into process.env before importing modules that read them
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

// Register the background notification listener ONCE at startup
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then begin listening for HTTP requests
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
};

startServer();
