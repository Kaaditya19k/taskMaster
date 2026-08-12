import Task from '../models/Task.js';
import Analytics from '../models/Analytics.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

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

export const getTasks = async (req, res) => {
  try {
    const { date, status } = req.query;
    const filter = { user: req.user._id };

    if (date) {
      const d = new Date(date);
      filter.date = { $gte: startOfDay(d), $lte: endOfDay(d) };
    }

    if (status) filter.status = status;

    const tasks = await Task.find(filter).sort({ start: 1 });
    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    Object.assign(task, req.body);
    await task.save();
    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateDailyAnalytics = async (userId, date) => {
  const tasks = await Task.find({
    user: userId,
    date: { $gte: startOfDay(date), $lte: endOfDay(date) },
  });

  const completed = tasks.filter((t) => t.status === 'completed');
  const missed = tasks.filter((t) => t.status === 'missed');
  const studyHours =
    completed.filter((t) => t.category === 'Study').reduce((s, t) => s + (t.duration || 0), 0) / 60;
  const workHours =
    completed
      .filter((t) => ['Work', 'Deep Work', 'Meeting'].includes(t.category))
      .reduce((s, t) => s + (t.duration || 0), 0) / 60;
  const exerciseMinutes = completed
    .filter((t) => t.category === 'Exercise')
    .reduce((s, t) => s + (t.duration || 0), 0);

  const completionRate = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
  const productivityScore = Math.min(
    100,
    Math.round(completionRate * 0.7 + Math.min(studyHours + workHours, 8) * 3.75)
  );
  const focusScore = Math.min(100, Math.round(completionRate * 0.5 + (studyHours + workHours) * 8));

  await Analytics.findOneAndUpdate(
    { user: userId, date: startOfDay(date) },
    {
      tasksCompleted: completed.length,
      tasksMissed: missed.length,
      tasksTotal: tasks.length,
      studyHours: Number(studyHours.toFixed(2)),
      workHours: Number(workHours.toFixed(2)),
      exerciseMinutes,
      focusScore,
      productivityScore,
      completionRate,
    },
    { upsert: true, new: true }
  );

  await User.findByIdAndUpdate(userId, { productivityScore });
};

export const completeTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    task.status = 'completed';
    await task.save();

    await Notification.create({
      user: req.user._id,
      title: 'Task Completed',
      message: `Great job finishing "${task.title}"!`,
      type: 'completed',
      meta: { taskId: task._id },
    });

    await updateDailyAnalytics(req.user._id, task.date);

    // Streak bump lightly on completion
    const user = await User.findById(req.user._id);
    if (user) {
      user.streak = (user.streak || 0) + 0; // streak updated on daily review
      await user.save();
    }

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const skipTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    task.status = 'skipped';
    await task.save();
    await updateDailyAnalytics(req.user._id, task.date);
    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markMissed = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    task.status = 'missed';
    await task.save();
    await updateDailyAnalytics(req.user._id, task.date);
    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTodaySummary = async (req, res) => {
  try {
    const today = new Date();
    const tasks = await Task.find({
      user: req.user._id,
      date: { $gte: startOfDay(today), $lte: endOfDay(today) },
    }).sort({ start: 1 });

    const upcoming = tasks.filter((t) => t.status === 'pending');
    const completed = tasks.filter((t) => t.status === 'completed');
    const missed = tasks.filter((t) => t.status === 'missed');

    res.json({
      success: true,
      summary: {
        total: tasks.length,
        upcoming,
        completed,
        missed,
        completionRate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
      },
      tasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
