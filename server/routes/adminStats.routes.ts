import { Router } from "express";
import { getAdminStats } from "../controllers/adminStats.controller";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { adminLimiter } from "../middleware/rateLimiter";
import { Response } from "express";

const router = Router();

// Admin middleware to check role
const requireAdmin = (req: AuthenticatedRequest, res: Response, next: Function) => {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "moderator")) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

router.get("/stats", adminLimiter, authenticateToken, requireAdmin, getAdminStats);

export default router;