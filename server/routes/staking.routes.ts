// server/routes/staking.routes.ts
import express from "express";
import {
  createStakingPosition,
  getStakingPlans,
  getUserStakingPositions,
  claimStake,
} from "../controllers/staking.controller";

const router = express.Router();

router.get("/plans", getStakingPlans);
router.post("/position", createStakingPosition);
router.get("/positions/:userId", getUserStakingPositions);
router.post("/claim/:id", claimStake);

export default router;
