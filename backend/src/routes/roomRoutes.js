import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getRooms,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/roomController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', getRooms);

router.post(
  '/',
  protect,
  authorizeRoles('Admin'),
  [
    body('roomName')
      .trim()
      .notEmpty()
      .withMessage('Room name is required')
      .isLength({ min: 2, max: 80 })
      .withMessage('Room name must be between 2 and 80 characters'),
    body('monthlyRent')
      .notEmpty()
      .withMessage('Monthly rent is required')
      .isFloat({ min: 0 })
      .withMessage('Monthly rent must be a non-negative number'),
    body('totalCapacity')
      .notEmpty()
      .withMessage('Total capacity is required')
      .isInt({ min: 1 })
      .withMessage('Total capacity must be at least 1'),
    body('availableBeds')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Available beds must be 0 or greater'),
  ],
  validateRequest,
  createRoom
);

router.put(
  '/:id',
  protect,
  authorizeRoles('Admin'),
  [
    param('id').isMongoId().withMessage('Invalid room ID'),
    body('roomName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Room name must be between 2 and 80 characters'),
    body('monthlyRent')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Monthly rent must be a non-negative number'),
    body('totalCapacity')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Total capacity must be at least 1'),
    body('availableBeds')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Available beds must be 0 or greater'),
  ],
  validateRequest,
  updateRoom
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('Admin'),
  [param('id').isMongoId().withMessage('Invalid room ID')],
  validateRequest,
  deleteRoom
);

export default router;
