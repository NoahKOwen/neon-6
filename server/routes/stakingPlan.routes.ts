
import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { financialLimiter } from "../middleware/rateLimiter";
import * as stakingPlanController from "../controllers/stakingPlan.controller";

const router = Router();

// Public: Get all active staking plans
router.get("/plans", stakingPlanController.getStakingPlans);

// Admin: Create staking plan
router.post(
  "/plans",
  authenticateToken,
  requirePermission("MANAGE_STAKING_TIERS"),
  stakingPlanController.createStakingPlan,
);

// Admin: Update staking plan
router.put(
  "/plans/:id",
  authenticateToken,
  requirePermission("MANAGE_STAKING_TIERS"),
  stakingPlanController.updateStakingPlan,
);

// Admin: Delete staking plan
router.delete(
  "/plans/:id",
  authenticateToken,
  requirePermission("MANAGE_STAKING_TIERS"),
  stakingPlanController.deleteStakingPlan,
);

// User: Create staking position
router.post(
  "/positions",
  financialLimiter,
  authenticateToken,
  requirePermission("FINANCIAL_TRANSACTIONS"),
  stakingPlanController.createStakingPosition,
);

// User: Get own staking positions
router.get(
  "/positions",
  authenticateToken,
  requirePermission("VIEW_STAKES"),
  stakingPlanController.getUserStakingPositions,
);

// User: Cancel staking position
router.delete(
  "/positions/:id",
  financialLimiter,
  authenticateToken,
  requirePermission("FINANCIAL_TRANSACTIONS"),
  stakingPlanController.cancelStakingPosition,
);

export default router;
