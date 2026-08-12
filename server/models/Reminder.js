import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['15min', '5min', 'atTime', 'missed', 'motivation'],
      required: true,
    },
    scheduledFor: { type: Date, required: true },
    sent: { type: Boolean, default: false },
    channel: {
      type: String,
      enum: ['browser', 'email', 'socket'],
      default: 'socket',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Reminder', reminderSchema);
