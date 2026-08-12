import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    avatar: { type: String, default: '' },
    age: { type: Number },
    occupation: { type: String, default: '' },
    wakeTime: { type: String, default: '06:00' },
    sleepTime: { type: String, default: '23:00' },
    workingHours: { type: String, default: '' },
    studyHours: { type: String, default: '' },
    goals: { type: String, default: '' },
    weeklyGoal: { type: String, default: '' },
    monthlyGoal: { type: String, default: '' },
    streak: { type: Number, default: 0 },
    productivityScore: { type: Number, default: 0 },
    settings: {
      darkMode: { type: Boolean, default: true },
      notifications: { type: Boolean, default: true },
      emailReminders: { type: Boolean, default: true },
      reminderMinutes: { type: [Number], default: [15, 5, 0] },
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
