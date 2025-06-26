
import express from "express";
import {
  getStakingTiers,
  createStakingTier,
  deleteStakingTier,
  createStake,
  getUserStakes,
  claimStake,
} from "../controllers/staking.controller";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

// Public routes
router.get("/staking-tiers", getStakingTiers);

// Protected routes (require authentication)
router.post("/staking-tiers", authenticateToken, createStakingTier);
router.delete("/staking-tiers/:id", authenticateToken, deleteStakingTier);
router.post("/stake", authenticateToken, createStake);
router.get("/stakes", authenticateToken, getUserStakes);
router.post("/stake/claim/:id", authenticateToken, claimStake);

export default router;
