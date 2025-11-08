import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getUserStreaks,
  recordActivity,
  getStreakMilestones,
  getStreakLeaderboard
} from '../controllers/streaks.controller';

const router = Router();

// Protected routes - require authentication
router.get('/overview', authenticateToken, getUserStreaks);
router.post('/activity', authenticateToken, recordActivity);
router.get('/milestones', authenticateToken, getStreakMilestones);
router.get('/leaderboard', authenticateToken, getStreakLeaderboard);

export default router;