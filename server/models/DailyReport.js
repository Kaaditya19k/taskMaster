import mongoose from 'mongoose';

const dailyReportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    completedGoals: { type: Boolean },
    dayRating: { type: String, default: '' },
    productivityRating: { type: Number, min: 1, max: 10 },
    distractions: { type: String, default: '' },
    notes: { type: String, default: '' },
    aiAnalysis: { type: String, default: '' },
    tomorrowPlan: { type: String, default: '' },
    improvements: [{ type: String }],
    motivation: { type: String, default: '' },
  },
  { timestamps: true }
);

dailyReportSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyReport', dailyReportSchema);
