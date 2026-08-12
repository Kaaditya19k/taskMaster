import Schedule from '../models/Schedule.js';
import Task from '../models/Task.js';
import Message from '../models/Message.js';
import DailyReport from '../models/DailyReport.js';
import User from '../models/User.js';
import {
  generateScheduleWithAI,
  rescheduleWithAI,
  chatWithMentor,
  generateDailyReview,
} from '../services/openaiService.js';

const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const endOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

const persistScheduleTasks = async (userId, scheduleId, date, aiTasks) => {
  const created = [];
  for (const t of aiTasks) {
    const task = await Task.create({
      user: userId,
      schedule: scheduleId,
      title: t.title,
      description: t.description || t.reason || '',
      start: t.start,
      end: t.end,
      date: startOfDay(date),
      priority: t.priority || 'Medium',
      category: t.category || 'Other',
      duration: t.duration || 30,
      reason: t.reason || '',
      color: t.color,
      icon: t.icon,
      status: 'pending',
    });
    created.push(task);
  }
  return created;
};

export const generateSchedule = async (req, res) => {
  try {
    const {
      wakeTime,
      sleepTime,
      busyHours,
      freeHours,
      meetings,
      classes,
      work,
      exercise,
      study,
      entertainment,
      extraNotes,
      notes,
      date,
    } = req.body;

    const prefs = {
      wakeTime: wakeTime || req.user.wakeTime,
      sleepTime: sleepTime || req.user.sleepTime,
      busyHours,
      freeHours,
      meetings,
      classes,
      work,
      exercise,
      study,
      entertainment,
      extraNotes,
    };

    const scheduleDate = date ? new Date(date) : new Date();
    const aiResult = await generateScheduleWithAI(prefs, notes || extraNotes, req.user);

    // Replace existing active schedule for that day
    await Task.deleteMany({
      user: req.user._id,
      date: { $gte: startOfDay(scheduleDate), $lte: endOfDay(scheduleDate) },
      status: { $ne: 'completed' },
    });

    const schedule = await Schedule.create({
      user: req.user._id,
      date: startOfDay(scheduleDate),
      summary: aiResult.summary,
      motivation: aiResult.motivation,
      inputNotes: notes || extraNotes || '',
      preferences: prefs,
      status: 'active',
    });

    const tasks = await persistScheduleTasks(req.user._id, schedule._id, scheduleDate, aiResult.tasks);
    schedule.tasks = tasks.map((t) => t._id);
    await schedule.save();

    // Persist wake/sleep prefs on user
    if (wakeTime || sleepTime) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(wakeTime && { wakeTime }),
        ...(sleepTime && { sleepTime }),
      });
    }

    res.status(201).json({
      success: true,
      schedule: { ...schedule.toObject(), tasks },
      summary: aiResult.summary,
      motivation: aiResult.motivation,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSchedule = async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const schedule = await Schedule.findOne({
      user: req.user._id,
      date: { $gte: startOfDay(date), $lte: endOfDay(date) },
    })
      .sort({ createdAt: -1 })
      .populate('tasks');

    const tasks = await Task.find({
      user: req.user._id,
      date: { $gte: startOfDay(date), $lte: endOfDay(date) },
    }).sort({ start: 1 });

    res.json({ success: true, schedule, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const reschedule = async (req, res) => {
  try {
    const { reason, duration, title, category, start, whatHappened } = req.body;
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const todayTasks = await Task.find({
      user: req.user._id,
      date: { $gte: startOfDay(now), $lte: endOfDay(now) },
    }).sort({ start: 1 });

    const completed = todayTasks.filter((t) => t.status === 'completed');
    const remaining = todayTasks
      .filter((t) => t.status === 'pending')
      .map((t) => ({
        title: t.title,
        start: t.start,
        end: t.end,
        priority: t.priority,
        category: t.category,
        duration: t.duration,
        reason: t.reason,
      }));

    const schedule = await Schedule.findOne({
      user: req.user._id,
      date: { $gte: startOfDay(now), $lte: endOfDay(now) },
    }).sort({ createdAt: -1 });

    const aiResult = await rescheduleWithAI({
      currentSchedule: schedule,
      currentTime,
      remainingTasks: remaining,
      newEvent: {
        title: title || 'Unexpected plan',
        duration: duration || 60,
        category: category || 'Other',
        start: start || currentTime,
      },
      reason: whatHappened || reason || 'User has another plan',
    });

    // Remove pending tasks and recreate from AI
    await Task.deleteMany({
      user: req.user._id,
      date: { $gte: startOfDay(now), $lte: endOfDay(now) },
      status: 'pending',
    });

    let scheduleDoc = schedule;
    if (!scheduleDoc) {
      scheduleDoc = await Schedule.create({
        user: req.user._id,
        date: startOfDay(now),
        summary: aiResult.summary,
        motivation: aiResult.motivation,
        status: 'active',
      });
    } else {
      scheduleDoc.summary = aiResult.summary;
      scheduleDoc.motivation = aiResult.motivation;
      await scheduleDoc.save();
    }

    const newTasks = await persistScheduleTasks(
      req.user._id,
      scheduleDoc._id,
      now,
      aiResult.tasks
    );

    res.json({
      success: true,
      summary: aiResult.summary,
      motivation: aiResult.motivation,
      completed,
      tasks: [...completed, ...newTasks].sort((a, b) => a.start.localeCompare(b.start)),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const mentorChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message required' });
    }

    await Message.create({
      user: req.user._id,
      role: 'user',
      content: message,
      type: 'chat',
    });

    const history = await Message.find({ user: req.user._id, type: 'chat' })
      .sort({ createdAt: -1 })
      .limit(20);

    const messages = history.reverse().map((m) => ({ role: m.role, content: m.content }));

    const reply = await chatWithMentor(messages, {
      name: req.user.name,
      streak: req.user.streak,
      productivityScore: req.user.productivityScore,
    });

    const assistantMsg = await Message.create({
      user: req.user._id,
      role: 'assistant',
      content: reply,
      type: 'chat',
    });

    res.json({ success: true, message: assistantMsg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const messages = await Message.find({ user: req.user._id, type: 'chat' })
      .sort({ createdAt: 1 })
      .limit(100);
    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const dailyReview = async (req, res) => {
  try {
    const { completedGoals, dayRating, productivityRating, distractions, notes } = req.body;
    const today = new Date();

    const tasks = await Task.find({
      user: req.user._id,
      date: { $gte: startOfDay(today), $lte: endOfDay(today) },
    });

    const dayStats = {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      missed: tasks.filter((t) => t.status === 'missed').length,
    };

    const ai = await generateDailyReview(
      { completedGoals, dayRating, productivityRating, distractions, notes },
      dayStats
    );

    const report = await DailyReport.findOneAndUpdate(
      { user: req.user._id, date: startOfDay(today) },
      {
        completedGoals,
        dayRating,
        productivityRating,
        distractions,
        notes,
        aiAnalysis: ai.aiAnalysis,
        tomorrowPlan: ai.tomorrowPlan,
        improvements: ai.improvements || [],
        motivation: ai.motivation,
      },
      { upsert: true, new: true }
    );

    // Update streak if goals completed
    if (completedGoals) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { streak: 1 } });
    }

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDailyReport = async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const report = await DailyReport.findOne({
      user: req.user._id,
      date: { $gte: startOfDay(date), $lte: endOfDay(date) },
    });
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const tomorrowPlan = async (req, res) => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const report = await DailyReport.findOne({
      user: req.user._id,
      date: { $gte: startOfDay(yesterday), $lte: endOfDay(yesterday) },
    });

    const prefs = {
      wakeTime: req.user.wakeTime,
      sleepTime: req.user.sleepTime,
      extraNotes: report?.tomorrowPlan || req.body.notes || '',
    };

    const aiResult = await generateScheduleWithAI(
      prefs,
      `Tomorrow's plan based on review: ${report?.tomorrowPlan || 'Fresh start'}. Improvements: ${(report?.improvements || []).join(', ')}`,
      req.user
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const schedule = await Schedule.create({
      user: req.user._id,
      date: startOfDay(tomorrow),
      summary: aiResult.summary,
      motivation: aiResult.motivation,
      inputNotes: prefs.extraNotes,
      preferences: prefs,
      status: 'active',
    });

    const tasks = await persistScheduleTasks(req.user._id, schedule._id, tomorrow, aiResult.tasks);
    schedule.tasks = tasks.map((t) => t._id);
    await schedule.save();

    res.json({ success: true, schedule: { ...schedule.toObject(), tasks }, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
