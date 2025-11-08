import { Router } from "express";
import { authenticateToken } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";
import { getSuspiciousActivities } from "../controllers/suspicious.controller";

const router = Router();

// Get suspicious activities - admin only
router.get(
  "/suspicious",
  authenticateToken,
  requirePermission("VIEW_ANALYTICS"),
  getSuspiciousActivities
);

export default router;