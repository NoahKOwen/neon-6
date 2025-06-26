import express from "express";
import {
  createStakingPosition,
  getStakingPlans,
  getUserStakingPositions,
  claimStake,
  claimStakingReward, // ✅ As per your note
} from "../controllers/staking.controller";
import { authMiddleware } from "../middleware/auth"; // ✅ Correct path based on your structure

const router = express.Router();

router.get("/plans", getStakingPlans);
router.post("/position", createStakingPosition);
router.get("/positions/:userId", getUserStakingPositions);
router.post("/claim/:id", claimStake);

// ✅ NEW: Reward Claim Route
router.post("/staking/claim/:id", authMiddleware, claimStakingReward);

export default router;
