import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { validateRequest, stakingValidationSchema } from '../middleware/validation';
import {
  getStakingPlans,
  createStakingPosition,
  getUserStakingPositions,
  getStakingStats,
  processMaturedStakes
} from '../controllers/unifiedStaking.controller';

const router = Router();

// Public routes
router.get('/staking-tiers', getStakingPlans); // Keep legacy endpoint for compatibility
router.get('/staking-plans', getStakingPlans);

// Protected user routes
router.use(authenticateToken);

router.get('/staking', getUserStakingPositions); // Keep legacy endpoint for compatibility
router.get('/staking-positions', getUserStakingPositions);

router.post('/stake', 
  requirePermission('CREATE_STAKES'),
  createStakingPosition
);

router.post('/staking-position',
  requirePermission('CREATE_STAKES'),
  createStakingPosition
);

// Admin routes
router.get('/admin/staking-stats',
  requirePermission('VIEW_ADMIN_ANALYTICS'),
  getStakingStats
);

router.post('/admin/process-matured-stakes',
  requirePermission('MANAGE_STAKING_TIERS'),
  processMaturedStakes
);

export default router;