import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    schedule: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule' },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    start: { type: String, required: true },
    end: { type: String, required: true },
    date: { type: Date, required: true },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    category: {
      type: String,
      enum: [
        'Morning Routine',
        'Deep Work',
        'Break',
        'Lunch',
        'Study',
        'Exercise',
        'Entertainment',
        'Work',
        'Meeting',
        'Family',
        'Sleep',
        'Other',
      ],
      default: 'Other',
    },
    duration: { type: Number, default: 30 },
    status: {
      type: String,
      enum: ['pending', 'completed', 'missed', 'skipped', 'rescheduled'],
      default: 'pending',
    },
    reason: { type: String, default: '' },
    color: { type: String, default: '#6366f1' },
    icon: { type: String, default: 'FiClock' },
    reminderSent: {
      fifteen: { type: Boolean, default: false },
      five: { type: Boolean, default: false },
      atTime: { type: Boolean, default: false },
      missed: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, date: 1 });
taskSchema.index({ user: 1, status: 1 });

export default mongoose.model('Task', taskSchema);
