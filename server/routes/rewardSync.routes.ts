import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission, PERMISSIONS } from '../middleware/rbac';
import {
  auditUserRewards,
  getRewardBreakdown,
  forceSyncRewards
} from '../controllers/rewardSync.controller';

const router = Router();

// User endpoints - accessible to authenticated users
router.get('/audit', authenticateToken, auditUserRewards);
router.get('/breakdown', authenticateToken, getRewardBreakdown);

// Admin endpoints - require admin permissions
router.post('/force-sync', 
  authenticateToken, 
  requirePermission(PERMISSIONS.MANAGE_USER_ROLES), 
  forceSyncRewards
);

export { router as rewardSyncRoutes };