import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import {
  getStakingPlans,
  getStakingPositions,
  createStakingPosition,
} from "../controllers/staking.controller";

const router = Router();

// 👇 GET all active staking plans
router.get("/plans", authMiddleware, getStakingPlans);

// 👇 GET current user's active/completed staking positions
router.get("/positions", authMiddleware, getStakingPositions);

// 👇 POST: Stake into a plan
router.post("/positions", authMiddleware, createStakingPosition);

export default router;
