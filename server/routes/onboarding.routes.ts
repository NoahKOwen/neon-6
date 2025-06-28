import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import {
  getUserOnboardingProgress,
  completeOnboardingStep,
  skipOnboardingStep,
  getTutorialModules,
  getUserBadges,
  resetUserOnboarding,
} from "../controllers/onboarding.controller";

const router = Router();

// User onboarding routes
router.get("/progress", authenticateToken, getUserOnboardingProgress);
router.post("/complete/:stepKey", authenticateToken, completeOnboardingStep);
router.post("/skip/:stepKey", authenticateToken, skipOnboardingStep);

// Tutorial routes
router.get("/tutorials", authenticateToken, getTutorialModules);

// Badge routes
router.get("/badges", authenticateToken, getUserBadges);

// Admin routes
router.delete("/reset/:userId", authenticateToken, requirePermission("MANAGE_USER_ROLES"), resetUserOnboarding);

export default router;