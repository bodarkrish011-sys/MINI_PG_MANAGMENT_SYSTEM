import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';

const isStandaloneTransactionError = (error) => {
  const msg = error?.message || '';
  return (
    error?.code === 20 ||
    msg.includes('Transaction numbers are only allowed on a replica set') ||
    msg.includes('does not support transactions')
  );
};

/**
 * POST /api/bookings
 * Authenticated users can request a booking if availableBeds > 0.
 */
export const createBooking = async (req, res, next) => {
  try {
    const { roomId, bookingDate } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Selected room not found',
      });
    }

    if (room.availableBeds <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No beds are available in this room',
      });
    }

    const existingPending = await Booking.findOne({
      userId: req.user._id,
      roomId: room._id,
      status: 'Pending',
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending booking request for this room',
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      roomId: room._id,
      bookingDate: bookingDate ? new Date(bookingDate) : new Date(),
      status: 'Pending',
    });

    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email role')
      .populate('roomId', 'roomName monthlyRent totalCapacity availableBeds');

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/my
 * Returns bookings belonging exclusively to the logged-in user.
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('roomId', 'roomName monthlyRent totalCapacity availableBeds')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 * Protected by checkBookingOwnership middleware.
 */
export const getMyBookingById = async (req, res) => {
  res.status(200).json({
    success: true,
    booking: req.booking,
  });
};

/**
 * DELETE /api/bookings/:id
 * Protected by checkBookingOwnership middleware — allows user to cancel their own Pending booking.
 */
export const cancelMyBooking = async (req, res, next) => {
  try {
    if (req.booking.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a booking that is already ${req.booking.status}`,
      });
    }

    await Booking.findByIdAndDelete(req.booking._id);

    res.status(200).json({
      success: true,
      message: 'Booking request cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings (Admin only)
 * Returns all booking requests across all users.
 */
export const getAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['Pending', 'Approved', 'Rejected'].includes(status)) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'name email role')
      .populate('roomId', 'roomName monthlyRent totalCapacity availableBeds')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Executes booking approval/rejection with optional Mongoose session.
 */
const processStatusUpdate = async (bookingId, targetStatus, session = null) => {
  const sessionOpts = session ? { session } : {};

  const existing = await Booking.findById(bookingId, null, sessionOpts);
  if (!existing) {
    const err = new Error('Booking request not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.status !== 'Pending') {
    const err = new Error(`Booking has already been ${existing.status.toLowerCase()}`);
    err.statusCode = 400;
    throw err;
  }

  if (targetStatus === 'Rejected') {
    const rejectedBooking = await Booking.findOneAndUpdate(
      { _id: bookingId, status: 'Pending' },
      { status: 'Rejected' },
      { new: true, ...sessionOpts }
    );

    if (!rejectedBooking) {
      const err = new Error('Booking status could not be updated because it is no longer pending');
      err.statusCode = 409;
      throw err;
    }
    return rejectedBooking;
  }

  // targetStatus === 'Approved'
  // 1. Atomically transition booking from Pending -> Approved
  const approvedBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, status: 'Pending' },
    { status: 'Approved' },
    { new: true, ...sessionOpts }
  );

  if (!approvedBooking) {
    const err = new Error('Booking status could not be updated because it is no longer pending');
    err.statusCode = 409;
    throw err;
  }

  // 2. Atomically decrement availableBeds only if availableBeds > 0 (prevents negative beds & overbooking)
  const updatedRoom = await Room.findOneAndUpdate(
    {
      _id: approvedBooking.roomId,
      availableBeds: { $gt: 0 },
    },
    { $inc: { availableBeds: -1 } },
    { new: true, ...sessionOpts }
  );

  if (!updatedRoom) {
    if (!session) {
      // Compensating rollback in standalone non-transaction mode
      await Booking.findByIdAndUpdate(approvedBooking._id, { status: 'Pending' });
    }
    const err = new Error('Cannot approve booking: no available beds remaining in this room');
    err.statusCode = 400;
    throw err;
  }

  return approvedBooking;
};

/**
 * PATCH /api/bookings/:id/status (Admin only)
 * Approves or rejects a pending booking using MongoDB transactions (with atomic fallback on standalone servers).
 */
export const updateBookingStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  let session;
  let updatedBooking;

  try {
    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      updatedBooking = await processStatusUpdate(id, status, session);
    });
  } catch (error) {
    if (isStandaloneTransactionError(error)) {
      // Fallback for local standalone MongoDB instances without replica set enabled
      try {
        updatedBooking = await processStatusUpdate(id, status, null);
      } catch (fallbackError) {
        return next(fallbackError);
      }
    } else {
      return next(error);
    }
  } finally {
    if (session) {
      await session.endSession();
    }
  }

  try {
    const populated = await Booking.findById(updatedBooking._id)
      .populate('userId', 'name email role')
      .populate('roomId', 'roomName monthlyRent totalCapacity availableBeds');

    res.status(200).json({
      success: true,
      message: `Booking ${status.toLowerCase()} successfully`,
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};
