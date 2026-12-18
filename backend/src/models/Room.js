import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomName: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
      unique: true,
      minlength: [2, 'Room name must be at least 2 characters'],
      maxlength: [80, 'Room name cannot exceed 80 characters'],
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [0, 'Monthly rent cannot be negative'],
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Total capacity must be at least 1'],
    },
    availableBeds: {
      type: Number,
      required: [true, 'Available beds count is required'],
      min: [0, 'Available beds cannot be negative'],
      validate: {
        validator: function validateBeds(value) {
          return value <= this.totalCapacity;
        },
        message: 'Available beds cannot exceed total capacity',
      },
    },
  },
  {
    collection: 'rooms',
    timestamps: true,
  }
);

roomSchema.index({ roomName: 'text', monthlyRent: 1 });

const Room = mongoose.model('Room', roomSchema);
export default Room;
