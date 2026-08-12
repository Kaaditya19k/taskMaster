import express from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  skipTask,
  markMissed,
  getTodaySummary,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getTasks);
router.get('/today', getTodaySummary);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/complete', completeTask);
router.post('/:id/skip', skipTask);
router.post('/:id/missed', markMissed);

export default router;
