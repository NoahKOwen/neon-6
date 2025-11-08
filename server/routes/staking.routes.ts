import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import {
  getStakingTiers,
  createStake,
  getUserStakes,
  createStakingTier,
  updateStakingTier,
  deleteStakingTier,
} from '../controllers/staking.controller';

const router = Router();

// Public routes
router.get('/staking-tiers', getStakingTiers);

// Authenticated routes
router.get('/stakes', authenticateToken, getUserStakes);
router.post('/stake', authenticateToken, requirePermission('FINANCIAL_TRANSACTIONS'), createStake);

// Admin routes
router.post('/admin/staking-tier', authenticateToken, requirePermission('MANAGE_STAKING_TIERS'), createStakingTier);
router.put('/admin/staking-tier/:id', authenticateToken, requirePermission('MANAGE_STAKING_TIERS'), updateStakingTier);
router.delete('/admin/staking-tier/:id', authenticateToken, requirePermission('MANAGE_STAKING_TIERS'), deleteStakingTier);

export default router;