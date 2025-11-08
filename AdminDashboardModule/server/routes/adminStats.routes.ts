import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { adminLimiter } from '../middleware/rateLimiter';
import { getAdminStats } from '../controllers/adminStats.controller';

const router = Router();

// Apply rate limiting and authentication
router.use(adminLimiter);
router.use(authenticateToken);

// Protected admin-only stats endpoint
router.get('/stats', requirePermission('VIEW_ANALYTICS'), getAdminStats);

export default router;