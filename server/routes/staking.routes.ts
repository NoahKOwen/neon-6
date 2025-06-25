import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { financialLimiter } from "../middleware/rateLimiter";
import * as stakingController from "../controllers/staking.controller";

const router = Router();

// ✅ Public: Get all staking tiers
router.get("/tiers", stakingController.getStakingTiers);

// ✅ Admin: Create staking tier
router.post(
  "/tiers",
  authenticateToken as any,
  requirePermission("ADMIN_ACCESS") as any,
  stakingController.createStakingTier,
);

// ✅ Admin: Delete staking tier
router.delete(
  "/tiers/:id",
  authenticateToken as any,
  requirePermission("ADMIN_ACCESS") as any,
  stakingController.deleteStakingTier,
);

// ✅ Authenticated user: Create stake
router.post(
  "/",
  financialLimiter as any,
  authenticateToken as any,
  requirePermission("FINANCIAL_TRANSACTIONS") as any,
  stakingController.createStake,
);

// ✅ Authenticated user: Get own stakes
router.get(
  "/",
  authenticateToken as any,
  requirePermission("VIEW_STAKES") as any,
  stakingController.getUserStakes,
);

export default router;
