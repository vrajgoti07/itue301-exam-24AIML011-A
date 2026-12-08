// backend/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// POST /api/v1/auth/register
// Registers a new customer; forces role='customer' regardless of what the client sends
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    // Build the document with role hardcoded to 'customer' (prevent privilege escalation)
    const customer = new Customer({
      name,
      email,
      password,
      phone: phone ? String(phone).trim() : undefined,
      role: 'customer',
    });

    // Run Mongoose schema validation BEFORE hashing so password length & email rules are checked
    await customer.validate();

    // Hash the plaintext password with 10 salt rounds before storing in MongoDB
    customer.password = await bcrypt.hash(password, 10);
    await customer.save({ validateBeforeSave: false });

    // Return safe user fields only (never return password hash)
    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

// POST /api/v1/auth/login
// Verifies credentials and returns a signed 1-hour JWT containing { id, role }
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Explicitly include password because Customer schema sets select: false
    const customer = await Customer.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

    // Use the exact same generic error message for unknown email or wrong password (prevents user enumeration)
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, customer.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Sign a stateless JWT so any backend instance can verify requests without session storage
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { register, login };
