import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { getUserStats } from '../controllers/userStats.controller';

const router = Router();

// GET /api/user/stats - Get comprehensive user statistics
router.get('/stats', authenticateToken, getUserStats);

export default router;