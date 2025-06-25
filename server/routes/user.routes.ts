
import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticateToken } from "../middleware/auth";

const router = Router();

/**
 * @route GET /user/me
 * @desc Get current user information
 * @access Private
 */
router.get("/me", authenticateToken, UserController.getCurrentUser);

/**
 * @route PATCH /user/update
 * @desc Update user information (username, walletAddress)
 * @access Private
 */
router.patch("/update", authenticateToken, UserController.updateUser);

export default router;
