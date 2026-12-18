import User from '../models/User.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';

export const seedIfEmpty = async ({ force = false } = {}) => {
  if (force) {
    await Promise.all([
      Booking.deleteMany({}),
      Room.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const userCount = await User.countDocuments();
  const roomCount = await Room.countDocuments();

  if (userCount > 0 && roomCount > 0 && !force) {
    return { seeded: false };
  }

  let adminUser = await User.findOne({ email: 'admin@minipg.com' });
  let residentUser = await User.findOne({ email: 'aarav@minipg.com' });
  let secondUser = await User.findOne({ email: 'priya@minipg.com' });

  if (!adminUser) {
    adminUser = await User.create({
      name: 'PG Administrator',
      email: 'admin@minipg.com',
      password: 'Admin@123',
      role: 'Admin',
    });
  }

  if (!residentUser) {
    residentUser = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@minipg.com',
      password: 'User@123',
      role: 'User',
    });
  }

  if (!secondUser) {
    secondUser = await User.create({
      name: 'Priya Sharma',
      email: 'priya@minipg.com',
      password: 'User@123',
      role: 'User',
    });
  }

  let rooms = await Room.find();
  if (rooms.length === 0) {
    rooms = await Room.insertMany([
      {
        roomName: 'Room 101 - Sunrise Single AC',
        monthlyRent: 12500,
        totalCapacity: 1,
        availableBeds: 1,
      },
      {
        roomName: 'Room 102 - Twin Sharing Deluxe',
        monthlyRent: 8500,
        totalCapacity: 2,
        availableBeds: 1,
      },
      {
        roomName: 'Room 103 - Triple Comfort Non-AC',
        monthlyRent: 6200,
        totalCapacity: 3,
        availableBeds: 2,
      },
      {
        roomName: 'Room 201 - Executive Studio',
        monthlyRent: 14500,
        totalCapacity: 1,
        availableBeds: 0,
      },
      {
        roomName: 'Room 202 - Twin Balcony View',
        monthlyRent: 9200,
        totalCapacity: 2,
        availableBeds: 2,
      },
      {
        roomName: 'Room 203 - Quad Budget Dorm',
        monthlyRent: 5000,
        totalCapacity: 4,
        availableBeds: 3,
      },
      {
        roomName: 'Room 301 - Garden Twin AC',
        monthlyRent: 9800,
        totalCapacity: 2,
        availableBeds: 1,
      },
    ]);
  }

  const bookingCount = await Booking.countDocuments();
  if (bookingCount === 0 && rooms.length >= 4) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextMonth = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    await Booking.insertMany([
      {
        userId: residentUser._id,
        roomId: rooms[1]._id,
        bookingDate: nextWeek,
        status: 'Approved',
      },
      {
        userId: residentUser._id,
        roomId: rooms[2]._id,
        bookingDate: nextMonth,
        status: 'Pending',
      },
      {
        userId: secondUser._id,
        roomId: rooms[0]._id,
        bookingDate: nextWeek,
        status: 'Pending',
      },
      {
        userId: secondUser._id,
        roomId: rooms[3]._id,
        bookingDate: now,
        status: 'Rejected',
      },
    ]);
  }

  return { seeded: true };
};
