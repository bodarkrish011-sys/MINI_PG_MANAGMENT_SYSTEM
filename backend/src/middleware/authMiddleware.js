import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Booking from '../models/Booking.js';

/**
 * Verifies JWT token from Authorization header and attaches authenticated user to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: missing authentication token',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'mini_pg_super_secret_jwt_key_2026_change_in_prod';
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: user account no longer exists',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: invalid or expired token',
    });
  }
};

/**
 * Role-based authorization middleware.
 * @param  {...string} roles Allowed roles (e.g. 'Admin', 'User')
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: authentication required',
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: ${req.user.role} role is not permitted to access this resource`,
      });
    }
    next();
  };
};

/**
 * Enforces that a user can only view or modify their own booking (via userId match).
 */
export const checkBookingOwnership = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format',
      });
    }

    const booking = await Booking.findById(id)
      .populate('userId', 'name email role')
      .populate('roomId', 'roomName monthlyRent totalCapacity availableBeds');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    const ownerId = booking.userId?._id
      ? booking.userId._id.toString()
      : booking.userId.toString();

    if (ownerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only view or modify your own bookings',
      });
    }

    req.booking = booking;
    next();
  } catch (error) {
    next(error);
  }
};
