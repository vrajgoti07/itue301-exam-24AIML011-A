// backend/routes/parcelRoutes.js
const express = require('express');
const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Customer routes
router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);
router.patch('/:id/cancel', authGuard, cancelParcel);

// Agent route for forward-only status progression
router.patch('/:id/status', authGuard, authorize('agent'), updateParcelStatus);

module.exports = router;
