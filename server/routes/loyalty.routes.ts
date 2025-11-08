import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import {
  getUserLoyalty,
  dailyCheckin,
  getXPHistory,
  getLoyaltyLeaderboard,
  getAdminLoyaltyStats,
  adjustUserXP,
} from "../controllers/loyalty.controller";

const router = Router();

// User routes
router.get("/", authenticateToken, getUserLoyalty);
router.post("/daily-checkin", authenticateToken, dailyCheckin);
router.get("/history", authenticateToken, getXPHistory);
router.get("/leaderboard", getLoyaltyLeaderboard); // Public route

// Admin routes
router.get("/admin", authenticateToken, requirePermission("VIEW_ANALYTICS"), getAdminLoyaltyStats);
router.patch("/admin/:userId", authenticateToken, requirePermission("MANAGE_USER_ROLES"), adjustUserXP);

export default router;