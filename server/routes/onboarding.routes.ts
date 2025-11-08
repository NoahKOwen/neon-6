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
  getStepTutorial,
  trackTutorialActivity,
  getPersonalizedPaths,
  assignOnboardingPath,
  getOnboardingAnalytics,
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

// Enhanced Interactive Features
// Get interactive tutorial content for a specific step
router.get("/tutorial/:stepKey", authenticateToken, getStepTutorial);

// Track user activity during tutorials for analytics
router.post("/activity", authenticateToken, trackTutorialActivity);

// Get personalized onboarding paths
router.get("/paths", authenticateToken, getPersonalizedPaths);

// Assign onboarding path to user
router.post("/paths/assign", authenticateToken, assignOnboardingPath);

// Get onboarding analytics (admin only)
router.get("/analytics", authenticateToken, requirePermission("VIEW_ANALYTICS"), getOnboardingAnalytics);

export default router;