import Room from '../models/Room.js';
import Booking from '../models/Booking.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/rooms
 * Public/Authenticated listing with server-side search, rent filtering, and pagination.
 */
export const getRooms = async (req, res, next) => {
  try {
    const {
      search = '',
      minRent,
      maxRent,
      availableOnly,
      page = 1,
      limit = 9,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      filter.roomName = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (minRent !== undefined && minRent !== '') {
      const parsedMin = Number(minRent);
      if (!Number.isNaN(parsedMin) && parsedMin >= 0) {
        filter.monthlyRent = { ...filter.monthlyRent, $gte: parsedMin };
      }
    }

    if (maxRent !== undefined && maxRent !== '') {
      const parsedMax = Number(maxRent);
      if (!Number.isNaN(parsedMax) && parsedMax >= 0) {
        filter.monthlyRent = { ...filter.monthlyRent, $lte: parsedMax };
      }
    }

    if (availableOnly === 'true') {
      filter.availableBeds = { $gt: 0 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [rooms, total] = await Promise.all([
      Room.find(filter).sort({ createdAt: -1, roomName: 1 }).skip(skip).limit(limitNum),
      Room.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      rooms,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/rooms (Admin only)
 */
export const createRoom = async (req, res, next) => {
  try {
    const { roomName, monthlyRent, totalCapacity, availableBeds } = req.body;

    const capacityNum = Number(totalCapacity);
    const bedsNum = availableBeds !== undefined ? Number(availableBeds) : capacityNum;

    if (bedsNum > capacityNum) {
      return res.status(400).json({
        success: false,
        message: 'Available beds cannot exceed total capacity',
      });
    }

    const room = await Room.create({
      roomName: roomName.trim(),
      monthlyRent: Number(monthlyRent),
      totalCapacity: capacityNum,
      availableBeds: bedsNum,
    });

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      room,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/rooms/:id (Admin only)
 */
export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    const nextRoomName = req.body.roomName !== undefined ? req.body.roomName.trim() : room.roomName;
    const nextRent = req.body.monthlyRent !== undefined ? Number(req.body.monthlyRent) : room.monthlyRent;
    const nextCapacity = req.body.totalCapacity !== undefined ? Number(req.body.totalCapacity) : room.totalCapacity;
    const nextBeds = req.body.availableBeds !== undefined ? Number(req.body.availableBeds) : room.availableBeds;

    if (nextBeds < 0) {
      return res.status(400).json({
        success: false,
        message: 'Available beds cannot be negative',
      });
    }

    if (nextBeds > nextCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Available beds cannot exceed total capacity',
      });
    }

    room.roomName = nextRoomName;
    room.monthlyRent = nextRent;
    room.totalCapacity = nextCapacity;
    room.availableBeds = nextBeds;

    await room.save();

    res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      room,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/rooms/:id (Admin only)
 */
export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    await Booking.deleteMany({ roomId: room._id });
    await room.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Room and associated booking records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
