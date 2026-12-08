// backend/routes/hubRoutes.js
const express = require('express');
const { getHubs, toggleHubOperational } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public cached hub listing
router.get('/', getHubs);

// Agent-only hub toggle + cache invalidation
router.patch('/:id', authGuard, authorize('agent'), toggleHubOperational);

module.exports = router;
