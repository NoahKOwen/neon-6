import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import {
  calculateStake,
  getTiers,
  submitStake,
  getUserStakes
} from "../controllers/newStaking.controller";

const router = Router();

// POST /api/stake - Calculate stake returns for given amount
router.post("/stake", calculateStake);

// GET /api/tiers - Get all available staking tiers
router.get("/tiers", getTiers);

// POST /api/submit-stake - Submit and save stake to database (requires auth)
router.post("/submit-stake", authenticateToken, submitStake);

// GET /api/user-stakes - Get user's submitted stakes (requires auth)
router.get("/user-stakes", authenticateToken, getUserStakes);

export default router;