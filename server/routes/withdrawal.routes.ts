
import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { financialLimiter } from "../middleware/rateLimiter";
import * as withdrawalController from "../controllers/withdrawal.controller";

const router = Router();

// User Routes
router.post(
  "/",
  financialLimiter,
  authenticateToken,
  requirePermission("FINANCIAL_TRANSACTIONS"),
  withdrawalController.createWithdrawal
);

router.get(
  "/my",
  authenticateToken,
  requirePermission("VIEW_WITHDRAWALS"),
  withdrawalController.getUserWithdrawals
);

// Admin Routes
router.get(
  "/all",
  authenticateToken,
  requirePermission("MANAGE_WITHDRAWALS"),
  withdrawalController.getAllWithdrawals
);

router.put(
  "/:id/status",
  authenticateToken,
  requirePermission("MANAGE_WITHDRAWALS"),
  withdrawalController.updateWithdrawalStatus
);

router.get(
  "/stats",
  authenticateToken,
  requirePermission("VIEW_WITHDRAWAL_ANALYTICS"),
  withdrawalController.getWithdrawalStats
);

export default router;
