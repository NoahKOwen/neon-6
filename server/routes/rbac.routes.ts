import express from 'express';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { storage } from '../storage';

const router = express.Router();

router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await storage.getUser(req.user!.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    return res.json({
      userId: user.id,
      email: user.email,
      role: user.role || 'user',
      isActive: user.isActive
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;