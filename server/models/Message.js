import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ['chat', 'review', 'suggestion'],
      default: 'chat',
    },
  },
  { timestamps: true }
);

messageSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Message', messageSchema);
