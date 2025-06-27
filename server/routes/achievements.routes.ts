import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { getUserAchievements, claimAchievement, getAllAchievements, getAchievementStats } from '../controllers/achievements.controller';

const router = Router();

// Get user's achievements with progress
router.get('/my-progress', authenticateToken, getUserAchievements);

// Claim an achievement reward
router.post('/claim/:achievementId', authenticateToken, claimAchievement);

// Get achievement stats
router.get('/stats', authenticateToken, getAchievementStats);

// Get all achievements (for admin or public view)
router.get('/', getAllAchievements);

export default router;