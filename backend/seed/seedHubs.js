// backend/seed/seedHubs.js
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

// Seed hubs for Gujarat corridor; one hub is intentionally closed (isOperational: false)
// so we can verify booking rejection (400) and UI disabled hub card behavior.
const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Anand Regional Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: false, // Intentionally non-operational for testing Task 4(a)
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    // Clear existing hubs and insert clean seed records (idempotent re-runs)
    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(hubsData);

    console.log(`[SEED] Inserted ${inserted.length} hubs:`);
    inserted.forEach((h) => {
      console.log(`  - ${h.name} (${h.city}, ${h.pincode}) | Operational: ${h.isOperational} | _id: ${h._id}`);
    });
  } catch (err) {
    console.error('[SEED] Error seeding hubs:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
