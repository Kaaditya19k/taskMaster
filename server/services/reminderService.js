import Task from '../models/Task.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Reminder from '../models/Reminder.js';
import { sendReminderEmail } from './emailService.js';

const reminderMessages = {
  fifteen: (title) => `${title} starts in 15 minutes. Get ready!`,
  five: (title) => `${title} starts in 5 minutes. Don't lose your streak.`,
  atTime: (title) => `Time for your ${title} session. Keep going!`,
  missed: (title) => `You missed ${title}. Let's reschedule and stay on track.`,
};

const parseTaskDateTime = (task) => {
  const d = new Date(task.date);
  const [h, m] = task.start.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
};

export const startReminderEngine = (io) => {
  // Check every 30 seconds for due reminders
  setInterval(async () => {
    try {
      const now = new Date();
      const startOfDay = new Date(now);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);

      const tasks = await Task.find({
        date: { $gte: startOfDay, $lte: endOfDay },
        status: 'pending',
      }).populate('user', 'name email settings');

      for (const task of tasks) {
        if (!task.user) continue;
        const settings = task.user.settings || {};
        if (settings.notifications === false) continue;

        const taskTime = parseTaskDateTime(task);
        const diffMs = taskTime - now;
        const diffMin = diffMs / 60000;

        const emitReminder = async (type, message) => {
          const notif = await Notification.create({
            user: task.user._id,
            title: type === 'missed' ? 'Missed Task' : 'Upcoming Task',
            message,
            type: type === 'missed' ? 'missed' : 'upcoming',
            meta: { taskId: task._id },
          });

          await Reminder.create({
            user: task.user._id,
            task: task._id,
            message,
            type: type === 'fifteen' ? '15min' : type === 'five' ? '5min' : type,
            scheduledFor: now,
            sent: true,
            channel: 'socket',
          });

          io.to(`user:${task.user._id}`).emit('reminder', {
            message,
            type,
            taskId: task._id,
            notification: notif,
          });

          if (settings.emailReminders && task.user.email) {
            sendReminderEmail(task.user.email, message).catch(() => {});
          }
        };

        if (diffMin <= 15 && diffMin > 5 && !task.reminderSent?.fifteen) {
          task.reminderSent = { ...task.reminderSent?.toObject?.() || task.reminderSent, fifteen: true };
          await task.save();
          await emitReminder('fifteen', reminderMessages.fifteen(task.title));
        } else if (diffMin <= 5 && diffMin > 0 && !task.reminderSent?.five) {
          task.reminderSent = { ...task.reminderSent?.toObject?.() || task.reminderSent, five: true };
          await task.save();
          await emitReminder('five', reminderMessages.five(task.title));
        } else if (diffMin <= 0 && diffMin > -2 && !task.reminderSent?.atTime) {
          task.reminderSent = { ...task.reminderSent?.toObject?.() || task.reminderSent, atTime: true };
          await task.save();
          await emitReminder('atTime', reminderMessages.atTime(task.title));
        } else if (diffMin < -15 && !task.reminderSent?.missed) {
          task.status = 'missed';
          task.reminderSent = { ...task.reminderSent?.toObject?.() || task.reminderSent, missed: true };
          await task.save();
          await emitReminder('missed', reminderMessages.missed(task.title));
        }
      }
    } catch (err) {
      console.error('Reminder engine error:', err.message);
    }
  }, 30000);

  console.log('Reminder engine started');
};
