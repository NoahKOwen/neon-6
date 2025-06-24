import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { financialLimiter } from '../middleware/rateLimiter';
import * as stakingController from '../controllers/staking.controller';

const router = Router();

// Get all staking tiers (public endpoint)
router.get('/tiers', stakingController.getStakingTiers);

// Create new staking tier (admin only)
router.post(
  '/tiers',
  authenticateToken,
  requirePermission('ADMIN_ACCESS'),
  stakingController.createStakingTier
);

// Delete staking tier (admin only)
router.delete(
  '/tiers/:id',
  authenticateToken,
  requirePermission('ADMIN_ACCESS'),
  stakingController.deleteStakingTier
);

// Create new stake
router.post(
  '/',
  financialLimiter,
  authenticateToken,
  requirePermission('FINANCIAL_TRANSACTIONS'),
  stakingController.createStake
);

// Get user's stakes
router.get(
  '/',
  authenticateToken,
  requirePermission('VIEW_STAKES'),
  stakingController.getUserStakes
);

export default router;