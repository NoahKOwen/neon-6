import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import {
  getRateLimitViolations,
  getRateLimitViolationsByIP,
  clearOldViolations,
} from "../utils/rateLimitLogger";

const router = Router();

// Admin middleware to check if user is admin
const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: Function,
) => {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  // In a real application, you'd check user role from database
  // For now, we'll check if email contains 'admin'
  if (!req.user.email.includes("admin")) {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
};

// Get recent rate limit violations
router.get(
  "/violations",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const violations = getRateLimitViolations(limit);

      res.json({
        violations,
        total: violations.length,
        summary: {
          last24Hours: violations.filter(
            (v) => Date.now() - v.timestamp.getTime() < 24 * 60 * 60 * 1000,
          ).length,
          lastHour: violations.filter(
            (v) => Date.now() - v.timestamp.getTime() < 60 * 60 * 1000,
          ).length,
        },
      });
    } catch (error) {
      console.error("Error fetching rate limit violations:", error);
      res.status(500).json({ error: "Failed to fetch violations" });
    }
  },
);

// Get rate limit violations by IP
router.get(
  "/violations/:ip",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const ip = req.params.ip;
      const limit = parseInt(req.query.limit as string) || 50;
      const violations = getRateLimitViolationsByIP(ip, limit);

      res.json({
        ip,
        violations,
        total: violations.length,
      });
    } catch (error) {
      console.error("Error fetching violations by IP:", error);
      res.status(500).json({ error: "Failed to fetch violations for IP" });
    }
  },
);

// Clear old violations (older than specified hours)
router.delete(
  "/violations/cleanup",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const hours = parseInt(req.query.hours as string) || 24;
      const cleared = clearOldViolations(hours);

      res.json({
        message: `Cleared ${cleared} old violations`,
        clearedCount: cleared,
        olderThanHours: hours,
      });
    } catch (error) {
      console.error("Error clearing old violations:", error);
      res.status(500).json({ error: "Failed to clear old violations" });
    }
  },
);

// Get rate limiting configuration info
router.get(
  "/config",
  authenticateToken,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const config = {
        generalLimiter: {
          windowMs: 15 * 60 * 1000, // 15 minutes
          max: 100,
          description: "General API rate limit",
        },
        authLimiter: {
          windowMs: 15 * 60 * 1000, // 15 minutes
          max: 5,
          description: "Authentication attempts limit",
        },
        financialLimiter: {
          windowMs: 60 * 60 * 1000, // 1 hour
          max: 10,
          description: "Financial operations limit",
        },
        miningLimiter: {
          windowMs: 5 * 60 * 1000, // 5 minutes
          max: 10,
          description: "Mining operations limit",
        },
        adminLimiter: {
          windowMs: 10 * 60 * 1000, // 10 minutes
          max: 50,
          description: "Admin operations limit",
        },
        taskLimiter: {
          windowMs: 60 * 60 * 1000, // 1 hour
          max: 5,
          description: "Task submissions limit",
        },
      };

      res.json({
        rateLimitConfiguration: config,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error fetching rate limit config:", error);
      res.status(500).json({ error: "Failed to fetch configuration" });
    }
  },
);

export default router;
