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
router.get("/tiers", getStakingTiers);

// Protected routes (require authentication)
router.post("/tiers", authenticateToken, createStakingTier);
router.delete("/tiers/:id", authenticateToken, deleteStakingTier);
router.post("/", authenticateToken, createStake);
router.get("/", authenticateToken, getUserStakes);
router.post("/claim/:id", authenticateToken, claimStake);

export default router;
