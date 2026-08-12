import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    tasksCompleted: { type: Number, default: 0 },
    tasksMissed: { type: Number, default: 0 },
    tasksTotal: { type: Number, default: 0 },
    studyHours: { type: Number, default: 0 },
    workHours: { type: Number, default: 0 },
    exerciseMinutes: { type: Number, default: 0 },
    focusScore: { type: Number, default: 0 },
    productivityScore: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
  },
  { timestamps: true }
);

analyticsSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('Analytics', analyticsSchema);
