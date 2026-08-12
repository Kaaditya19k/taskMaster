import Analytics from '../models/Analytics.js';
import Task from '../models/Task.js';
import Habit from '../models/Habit.js';

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const getAnalytics = async (req, res) => {
  try {
    const days = Number(req.query.days) || 7;
    const since = new Date();
    since.setDate(since.getDate() - days);
    since.setHours(0, 0, 0, 0);

    let analytics = await Analytics.find({
      user: req.user._id,
      date: { $gte: since },
    }).sort({ date: 1 });

    // Backfill from tasks if analytics empty
    if (!analytics.length) {
      const tasks = await Task.find({
        user: req.user._id,
        date: { $gte: since },
      });

      const byDay = {};
      for (const t of tasks) {
        const key = startOfDay(t.date).toISOString();
        if (!byDay[key]) {
          byDay[key] = {
            date: startOfDay(t.date),
            tasksCompleted: 0,
            tasksMissed: 0,
            tasksTotal: 0,
            studyHours: 0,
            workHours: 0,
            exerciseMinutes: 0,
          };
        }
        byDay[key].tasksTotal += 1;
        if (t.status === 'completed') {
          byDay[key].tasksCompleted += 1;
          if (t.category === 'Study') byDay[key].studyHours += (t.duration || 0) / 60;
          if (['Work', 'Deep Work', 'Meeting'].includes(t.category)) {
            byDay[key].workHours += (t.duration || 0) / 60;
          }
          if (t.category === 'Exercise') byDay[key].exerciseMinutes += t.duration || 0;
        }
        if (t.status === 'missed') byDay[key].tasksMissed += 1;
      }

      analytics = Object.values(byDay).map((d) => ({
        ...d,
        completionRate: d.tasksTotal ? Math.round((d.tasksCompleted / d.tasksTotal) * 100) : 0,
        focusScore: Math.min(100, Math.round((d.studyHours + d.workHours) * 10)),
        productivityScore: d.tasksTotal
          ? Math.round((d.tasksCompleted / d.tasksTotal) * 100)
          : 0,
      }));
    }

    const totals = analytics.reduce(
      (acc, a) => ({
        studyHours: acc.studyHours + (a.studyHours || 0),
        workHours: acc.workHours + (a.workHours || 0),
        exerciseMinutes: acc.exerciseMinutes + (a.exerciseMinutes || 0),
        tasksCompleted: acc.tasksCompleted + (a.tasksCompleted || 0),
        tasksMissed: acc.tasksMissed + (a.tasksMissed || 0),
      }),
      { studyHours: 0, workHours: 0, exerciseMinutes: 0, tasksCompleted: 0, tasksMissed: 0 }
    );

    const avgFocus = analytics.length
      ? Math.round(analytics.reduce((s, a) => s + (a.focusScore || 0), 0) / analytics.length)
      : 0;

    res.json({
      success: true,
      analytics,
      totals: {
        ...totals,
        studyHours: Number(totals.studyHours.toFixed(1)),
        workHours: Number(totals.workHours.toFixed(1)),
        avgFocus,
        streak: req.user.streak || 0,
        productivityScore: req.user.productivityScore || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCalendarMonth = async (req, res) => {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const month = Number(req.query.month) ?? new Date().getMonth();

    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0, 23, 59, 59);

    const tasks = await Task.find({
      user: req.user._id,
      date: { $gte: start, $lte: end },
    });

    const byDate = {};
    for (const t of tasks) {
      const key = startOfDay(t.date).toISOString().slice(0, 10);
      if (!byDate[key]) {
        byDate[key] = { date: key, total: 0, completed: 0, missed: 0, pending: 0 };
      }
      byDate[key].total += 1;
      byDate[key][t.status] = (byDate[key][t.status] || 0) + 1;
    }

    res.json({ success: true, days: Object.values(byDate) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id, active: true });
    res.json({ success: true, habits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createHabit = async (req, res) => {
  try {
    const habit = await Habit.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, habit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const completeHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    const today = startOfDay(new Date());
    const already = habit.completedDates.some(
      (d) => startOfDay(d).getTime() === today.getTime()
    );

    if (!already) {
      habit.completedDates.push(today);
      habit.streak += 1;
      if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
      await habit.save();
    }

    res.json({ success: true, habit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
