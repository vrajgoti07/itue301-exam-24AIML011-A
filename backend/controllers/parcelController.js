// backend/controllers/parcelController.js
const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

// Allowed forward-only delivery lifecycle sequence
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Helper to look up a parcel by MongoDB _id or trackingId (e.g. SP1733...)
const findParcelByIdOrTracking = async (id) => {
  if (mongoose.isValidObjectId(id)) {
    return Parcel.findById(id);
  }
  if (typeof id === 'string' && id.startsWith('SP')) {
    return Parcel.findOne({ trackingId: id });
  }
  // Triggers Mongoose CastError -> errorHandler returns 400 "Invalid id"
  return Parcel.findById(id);
};

// POST /api/v1/parcels
// Customer-only: validates origin hub, computes charge on server, saves parcel, emits async event
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // (a) Ensure origin hub exists and is currently operational
    const originHub = await Hub.findById(originHubId);
    if (!originHub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist',
      });
    }
    if (!originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational',
      });
    }

    // (b) Always compute charge on the server; ignore any client-supplied charge
    const normalizedService = serviceType || 'standard';
    const charge = calculateCharge(weightKg, normalizedService);

    // Fetch customer email for the background notification payload
    const customer = await Customer.findById(req.user.id).select('email').lean();

    // (c) & (d) Generate a unique trackingId (with collision retry) and save parcel
    let savedParcel = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const trackingId = generateTrackingId();
      const exists = await Parcel.exists({ trackingId });
      if (exists) {
        continue;
      }

      try {
        savedParcel = await Parcel.create({
          trackingId,
          customerId: req.user.id,
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg,
          serviceType: normalizedService,
          charge,
          status: 'booked',
        });
        break;
      } catch (createErr) {
        // Retry only if rare simultaneous collision hit unique index on trackingId
        if (createErr.code === 11000 && createErr.keyPattern?.trackingId) {
          continue;
        }
        throw createErr;
      }
    }

    if (!savedParcel) {
      return res.status(500).json({
        success: false,
        message: 'Could not generate a unique tracking ID. Please try again.',
      });
    }

    // (e) Emit background event AFTER save and respond immediately without awaiting listener
    parcelEvents.emit('parcel-booked', {
      trackingId: savedParcel.trackingId,
      destinationCity: savedParcel.destinationCity,
      email: customer?.email || '',
    });

    return res.status(201).json({
      success: true,
      parcel: savedParcel,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/parcels/my
// Customer-only: returns logged-in customer's parcels newest-first with origin hub name & city
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel
// Owner-only: cancels a parcel if it is still in 'booked' status
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Enforce ownership: another customer cannot cancel someone else's parcel
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status. Only 'booked' parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/status
// Agent-only: advances parcel strictly one step forward along FLOW
const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Terminal statuses cannot be moved
    if (parcel.status === 'cancelled' || parcel.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: `Cannot update status: parcel is already ${parcel.status}`,
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const requestedStatus = req.body?.status;

    let nextStatus;
    if (requestedStatus !== undefined) {
      const newIndex = FLOW.indexOf(requestedStatus);
      if (newIndex === -1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status '${requestedStatus}'. Allowed values: ${FLOW.join(', ')}`,
        });
      }
      if (newIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid transition from '${parcel.status}' to '${requestedStatus}'. Next allowed status is '${FLOW[currentIndex + 1]}'.`,
        });
      }
      nextStatus = requestedStatus;
    } else {
      // Auto-advance to the next sequential stage when no status is supplied in body
      nextStatus = FLOW[currentIndex + 1];
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
