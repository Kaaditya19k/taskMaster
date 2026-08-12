import express from 'express';
import {
  generateSchedule,
  getSchedule,
  reschedule,
  mentorChat,
  getChatHistory,
  dailyReview,
  getDailyReport,
  tomorrowPlan,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/generate-schedule', generateSchedule);
router.get('/schedule', getSchedule);
router.post('/reschedule', reschedule);
router.post('/chat', mentorChat);
router.get('/chat', getChatHistory);
router.post('/daily-review', dailyReview);
router.get('/daily-review', getDailyReport);
router.post('/tomorrow-plan', tomorrowPlan);

export default router;
