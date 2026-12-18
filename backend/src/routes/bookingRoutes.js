import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createBooking,
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
  getAllBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import {
  protect,
  authorizeRoles,
  checkBookingOwnership,
} from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/',
  protect,
  [
    body('roomId')
      .notEmpty()
      .withMessage('Room ID is required')
      .isMongoId()
      .withMessage('Invalid room ID'),
    body('bookingDate')
      .optional()
      .isISO8601()
      .withMessage('Please provide a valid booking date'),
  ],
  validateRequest,
  createBooking
);

router.get('/my', protect, getMyBookings);

router.get(
  '/',
  protect,
  authorizeRoles('Admin'),
  getAllBookings
);

router.get(
  '/:id',
  protect,
  checkBookingOwnership,
  getMyBookingById
);

router.delete(
  '/:id',
  protect,
  checkBookingOwnership,
  cancelMyBooking
);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('Admin'),
  [
    param('id').isMongoId().withMessage('Invalid booking ID'),
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(['Approved', 'Rejected'])
      .withMessage('Status must be either Approved or Rejected'),
  ],
  validateRequest,
  updateBookingStatus
);

export default router;
