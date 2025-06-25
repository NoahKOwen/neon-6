import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission, PERMISSIONS } from "../middleware/rbac";
import { adminOnly } from "../middleware/adminOnly";
import { DepositController } from "../controllers/deposit.controller";

const router = Router();

/**
 * ============================
 * ✅ User Deposit Routes
 * ============================
 */

// Submit a new deposit
router.post(
  "/deposit",
  authenticateToken,
  requirePermission(PERMISSIONS.FINANCE_DEPOSIT),
  DepositController.createDeposit,
);

// Get deposit history for logged-in user
router.get(
  "/deposits",
  authenticateToken,
  requirePermission(PERMISSIONS.BASIC_READ),
  DepositController.getUserDeposits,
);

/**
 * ============================
 * ✅ Admin Deposit Management
 * ============================
 */

// View all pending deposits
router.get(
  "/admin/deposits/pending",
  authenticateToken,
  adminOnly,
  DepositController.getPendingDeposits,
);

// View all deposits
router.get(
  "/admin/deposits",
  authenticateToken,
  adminOnly,
  DepositController.getAllDeposits,
);

// Approve a deposit
router.post(
  "/admin/deposits/approve",
  authenticateToken,
  adminOnly,
  DepositController.approveDeposit,
);

// Reject a deposit
router.post(
  "/admin/deposits/reject",
  authenticateToken,
  adminOnly,
  DepositController.rejectDeposit,
);

export default router;
