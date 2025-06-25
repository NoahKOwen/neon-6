import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { adminOnly } from "../middleware/adminOnly";
import { DepositController } from "../controllers/deposit.controller";

const router = Router();

// User routes
router.post(
  "/deposit",
  authenticateToken,
  requirePermission(PERMISSIONS.FINANCE_DEPOSIT),
  DepositController.createDeposit
);

router.get(
  "/deposits",
  authenticateToken,
  requirePermission(PERMISSIONS.BASIC_READ),
  DepositController.getUserDeposits
);

// Admin routes
router.get(
  "/admin/deposits/pending",
  authenticateToken,
  adminOnly,
  DepositController.getPendingDeposits
);

router.get(
  "/admin/deposits",
  authenticateToken,
  adminOnly,
  DepositController.getAllDeposits
);

router.post(
  "/admin/deposits/approve",
  authenticateToken,
  adminOnly,
  DepositController.approveDeposit
);

router.post(
  "/admin/deposits/reject",
  authenticateToken,
  adminOnly,
  DepositController.rejectDeposit
);

export default router;