// server/routes/staking.routes.ts
import express from "express";
import {
  createStakingPosition,
  getStakingPlans,
  getUserStakingPositions,
} from "../controllers/staking.controller";

const router = express.Router();

router.get("/plans", getStakingPlans);
router.post("/position", createStakingPosition);
router.get("/positions/:userId", getUserStakingPositions);

export default router;
