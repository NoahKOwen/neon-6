import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { getUserAchievements, claimAchievement, getAllAchievements, getAchievementStats, refreshMiningAchievements } from '../controllers/achievements.controller';

const router = Router();

// Get user's achievements with progress
router.get('/my-progress', authenticateToken, getUserAchievements);

// Claim an achievement reward
router.post('/claim/:achievementId', authenticateToken, claimAchievement);

// Get achievement stats
router.get('/stats', authenticateToken, getAchievementStats);

// Refresh mining achievement progress
router.post('/refresh-mining', authenticateToken, refreshMiningAchievements);

// Get all achievements (for admin or public view)
router.get('/', getAllAchievements);

export default router;