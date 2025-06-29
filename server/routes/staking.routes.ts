import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { financialLimiter } from "../middleware/rateLimiter";
import * as stakingController from "../controllers/staking.controller";

const router = Router();

// ✅ Public: Get all staking tiers
router.get("/tiers", stakingController.getStakingTiers);

// ✅ Authenticated user: Create stake
router.post(
  "/",
  financialLimiter,
  authenticateToken,
  requirePermission("FINANCIAL_TRANSACTIONS"),
  stakingController.createStake,
);

// ✅ Authenticated user: Get own stakes
router.get(
  "/",
  authenticateToken,
  requirePermission("VIEW_STAKES"),
  stakingController.getUserStakes,
);

export default router;
