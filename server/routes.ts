import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, AuthenticatedRequest } from "./middleware/auth";
import {
  generalLimiter,
  authLimiter,
  financialLimiter,
  miningLimiter,
  adminLimiter,
  taskLimiter,
} from "./middleware/rateLimiter";
import authRoutes from "./routes/auth";
import depositRoutes from "./routes/deposit";
import walletRoutes from "./routes/wallet";
import stakingTierRoutes from "./routes/staking-tiers";
import stakeRoutes from "./routes/stake";
import stakingRoutes from "./routes/staking.routes";
import withdrawalRoutes from "./routes/withdrawal";
import miningRoutes from "./routes/mining";
import kycRoutes from "./routes/kyc";
import loyaltyRoutes from "./routes/loyalty";
import loanRoutes from "./routes/loan";
import leaderboardRoutes from "./routes/leaderboard";
import taskRoutes from "./routes/task";
import checkinRoutes from "./routes/checkin";
import adminRoutes from "./routes/admin";
import rateLimitMonitorRoutes from "./routes/rateLimitMonitor";
import roleManagementRoutes from "./routes/roleManagement";
import analyticsRoutes from "./routes/analytics";
import adminUserRoutes from "./routes/adminUser.routes";
import adminStatsRoutes from "./routes/adminStats.routes";

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply general rate limiting to all API routes
  app.use("/api", generalLimiter);

  // Auth routes with strict rate limiting
  app.use("/api/auth", authLimiter, authRoutes);

  // Financial operations with strict rate limiting
  app.use("/api/deposit", financialLimiter, depositRoutes);
  app.use("/api/withdraw", financialLimiter, withdrawalRoutes);

  // Mining routes with specific rate limiting
  app.use("/api/mining", miningLimiter, miningRoutes);

  // Task routes with submission rate limiting
  app.use("/api/tasks", taskLimiter, taskRoutes);

  // Admin routes with elevated rate limiting
  app.use("/api/admin", adminLimiter, adminRoutes);

  // Rate limit monitoring routes (admin only)
  app.use("/api/admin/rate-limits", adminLimiter, rateLimitMonitorRoutes);

  // Role management routes (admin only)
  app.use("/api/rbac", adminLimiter, roleManagementRoutes);

  // Analytics routes (admin only)
  app.use("/api/admin", adminLimiter, analyticsRoutes);
  
  // Admin user management routes (admin only)
  app.use("/api/admin", adminLimiter, adminUserRoutes);
  
  // Admin statistics routes (admin only)
  app.use("/api/admin", adminLimiter, adminStatsRoutes);

  // Standard XNRT Platform routes
  app.use("/api", walletRoutes);
  app.use("/api", stakingTierRoutes);
  app.use("/api", stakeRoutes);
  app.use("/api/staking", stakingRoutes);
  app.use("/api", kycRoutes);
  app.use("/api", loyaltyRoutes);
  app.use("/api/loan", loanRoutes);
  app.use("/api/leaderboard", leaderboardRoutes);
  app.use("/api/checkin", checkinRoutes);

  // Protected route example
  app.get(
    "/api/protected",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!req.user) {
          return res.status(401).json({ message: "User not authenticated" });
        }

        const user = await storage.getUser(req.user.userId);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        const { password, ...userWithoutPassword } = user;
        res.json({
          message: "Access granted to protected resource",
          user: userWithoutPassword,
        });
      } catch (error) {
        console.error("Protected route error:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    },
  );

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "OK",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
