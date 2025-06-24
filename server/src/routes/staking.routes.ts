import express from "express";
import {
  getStakingPlans,
  getStakingPositions,
  createStakingPosition,
} from "@/controllers/staking.controller";
import { authMiddleware } from "@/middleware/auth";

const router = express.Router();

router.get("/plans", authMiddleware, getStakingPlans);
router.get("/positions", authMiddleware, getStakingPositions);
router.post("/positions", authMiddleware, createStakingPosition);

export default router;
