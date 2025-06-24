import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { requirePermission } from '../../middleware/rbac';
import { financialLimiter } from '../../middleware/rateLimiter';
import * as stakingController from '../controllers/staking.controller';

const router = Router();

// Get all staking tiers (public endpoint)
router.get('/staking-tiers', stakingController.getStakingTiers);

// Create new staking tier (admin only)
router.post(
  '/admin/staking-tier',
  authenticateToken,
  requirePermission('ADMIN_ACCESS'),
  stakingController.createStakingTier
);

// Create new stake
router.post(
  '/stake',
  financialLimiter,
  authenticateToken,
  requirePermission('FINANCIAL_TRANSACTIONS'),
  stakingController.createStake
);

// Get user's stakes
router.get(
  '/stakes',
  authenticateToken,
  requirePermission('VIEW_STAKES'),
  stakingController.getUserStakes
);

export default router;