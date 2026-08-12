import express from 'express';
import {
  getAnalytics,
  getCalendarMonth,
  getHabits,
  createHabit,
  completeHabit,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getAnalytics);
router.get('/calendar', getCalendarMonth);
router.get('/habits', getHabits);
router.post('/habits', createHabit);
router.post('/habits/:id/complete', completeHabit);

export default router;
