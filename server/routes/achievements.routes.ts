import { Router } from "express";
import { AchievementsController } from "../controllers/achievements.controller";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// Public routes
router.get("/", AchievementsController.getAllAchievements);

// Protected routes
router.get("/my-progress", authenticateToken, AchievementsController.getMyProgress);
router.get("/stats", authenticateToken, AchievementsController.getAchievementStats);
router.post("/claim/:id", authenticateToken, AchievementsController.claimAchievement);
router.post("/check-progress", authenticateToken, AchievementsController.checkAndUnlockAchievements);

export default router;