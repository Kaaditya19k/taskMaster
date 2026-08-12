import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    summary: { type: String, default: '' },
    motivation: { type: String, default: '' },
    inputNotes: { type: String, default: '' },
    preferences: {
      wakeTime: String,
      sleepTime: String,
      busyHours: String,
      freeHours: String,
      meetings: String,
      classes: String,
      work: String,
      exercise: String,
      study: String,
      entertainment: String,
      extraNotes: String,
    },
    tasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }
);

scheduleSchema.index({ user: 1, date: 1 });

export default mongoose.model('Schedule', scheduleSchema);
