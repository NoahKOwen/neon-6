
import { Router } from "express";
import { ReferralController } from "../controllers/referral.controller";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";

const router = Router();

/**
 * @route GET /referral/rewards/me
 * @desc Get current user's referral rewards
 * @access Private (User)
 */
router.get("/rewards/me", authenticateToken, ReferralController.getMyRewards);

/**
 * @route GET /referral/code/me
 * @desc Get current user's referral code and stats
 * @access Private (User)
 */
router.get("/code/me", authenticateToken, ReferralController.getMyReferralCode);

/**
 * @route POST /referral/process/:depositId
 * @desc Process referral rewards for a deposit
 * @access Private (Admin)
 */
router.post("/process/:depositId", 
  authenticateToken, 
  requirePermission('MANAGE_REFERRALS'), 
  ReferralController.processRewards
);

/**
 * @route GET /admin/referral/rewards
 * @desc Get all referral rewards
 * @access Private (Admin)
 */
router.get("/admin/rewards", 
  authenticateToken, 
  requirePermission('VIEW_REFERRALS'), 
  ReferralController.getAllRewards
);

/**
 * @route GET /admin/referral/config
 * @desc Get referral configuration
 * @access Private (Admin)
 */
router.get("/admin/config", 
  authenticateToken, 
  requirePermission('MANAGE_REFERRALS'), 
  ReferralController.getConfig
);

/**
 * @route PUT /admin/referral/config
 * @desc Update referral configuration
 * @access Private (Admin)
 */
router.put("/admin/config", 
  authenticateToken, 
  requirePermission('MANAGE_REFERRALS'), 
  ReferralController.updateConfig
);

export default router;
