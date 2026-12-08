// backend/seed/createAgent.js
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

// Creates an agent account directly in MongoDB because public /register always forces role='customer'
const AGENT_CREDENTIALS = {
  name: 'SwiftParcel Agent',
  email: 'agent@swiftparcel.in',
  password: 'Agent@123',
  phone: '9876543210',
  role: 'agent',
};

const createAgent = async () => {
  try {
    await connectDB();

    const existing = await Customer.findOne({ email: AGENT_CREDENTIALS.email });
    if (existing) {
      console.log('[SEED] Agent account already exists:');
      console.log(`  Email:    ${AGENT_CREDENTIALS.email}`);
      console.log(`  Password: ${AGENT_CREDENTIALS.password}`);
      console.log(`  Role:     ${existing.role}`);
      return;
    }

    const hashedPassword = await bcrypt.hash(AGENT_CREDENTIALS.password, 10);

    const agent = await Customer.create({
      name: AGENT_CREDENTIALS.name,
      email: AGENT_CREDENTIALS.email,
      password: hashedPassword,
      phone: AGENT_CREDENTIALS.phone,
      role: AGENT_CREDENTIALS.role,
    });

    console.log('[SEED] Agent account created successfully! Use these credentials for testing:');
    console.log(`  ID:       ${agent._id}`);
    console.log(`  Email:    ${AGENT_CREDENTIALS.email}`);
    console.log(`  Password: ${AGENT_CREDENTIALS.password}`);
    console.log(`  Role:     ${agent.role}`);
  } catch (err) {
    console.error('[SEED] Error creating agent:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

createAgent();
