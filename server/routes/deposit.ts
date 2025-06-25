import express from "express";
import * as depositController from "../controllers/deposit.controller";
import { authenticateToken } from "../middleware/auth";
import { adminOnly } from "../middleware/adminOnly";

const router = express.Router();

// User routes
router.post("/", authenticateToken, depositController.createDeposit);
router.get("/my", authenticateToken, depositController.getMyDeposits);

// Admin routes
router.get("/", authenticateToken, adminOnly, depositController.getAllDeposits);
router.get(
  "/pending",
  authenticateToken,
  adminOnly,
  depositController.getPendingDeposits,
);
router.post(
  "/approve",
  authenticateToken,
  adminOnly,
  depositController.approveDeposit,
);
router.post(
  "/reject",
  authenticateToken,
  adminOnly,
  depositController.rejectDeposit,
);

export default router;
