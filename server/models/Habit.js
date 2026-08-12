import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    frequency: {
      type: String,
      enum: ['daily', 'weekly'],
      default: 'daily',
    },
    streak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    completedDates: [{ type: Date }],
    color: { type: String, default: '#22c55e' },
    icon: { type: String, default: 'FiCheck' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Habit', habitSchema);
