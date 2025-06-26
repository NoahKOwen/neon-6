
<old_str>import express from "express";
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

export default router;</old_str>
<new_str>import express from "express";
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
router.get("/tiers", getStakingTiers); // Backward compatibility

// Protected routes (require authentication)
router.post("/tiers", authenticateToken, createStakingTier);
router.delete("/tiers/:id", authenticateToken, deleteStakingTier);
router.post("/stake", authenticateToken, createStake);
router.post("/", authenticateToken, createStake); // Backward compatibility
router.get("/stakes", authenticateToken, getUserStakes);
router.get("/", authenticateToken, getUserStakes); // Backward compatibility
router.post("/stake/claim/:id", authenticateToken, claimStake);
router.post("/claim/:id", authenticateToken, claimStake); // Backward compatibility

export default router;</new_str>
