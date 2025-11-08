import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { 
  getReferralSummary,
  getMyReferralSummary,
  getReferralChain,
  distributeReferralReward,
  getReferralStats
} from '../controllers/referral.controller';

const router = Router();

/**
 * Public referral routes (authenticated users)
 */

// Get current user's referral summary
router.get('/my-summary', authenticateToken, getMyReferralSummary);

// Get referral summary for specific user (self or admin)
router.get('/summary/:userId', authenticateToken, getReferralSummary);

// Get referral chain for specific user (self or admin)
router.get('/chain/:userId', authenticateToken, getReferralChain);

/**
 * Admin referral routes
 */

// Manually trigger referral reward distribution (admin only)
router.post('/distribute/:depositId', authenticateToken, distributeReferralReward);

// Get system referral statistics (admin only)
router.get('/admin/stats', authenticateToken, getReferralStats);

export default router;