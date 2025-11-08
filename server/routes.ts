import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, AuthenticatedRequest } from "./middleware/auth";
import { generalLimiter } from "./middleware/rateLimiter";
// Import available route modules
import walletRoutes from "./routes/wallet";
import walletSimpleRoutes from "./routes/wallet-simple.routes";
import checkinRoutes from "./routes/checkin";
import roleManagementRoutes from "./routes/roleManagement";
import userRoutes from "./routes/user.routes";
import referralRoutes from "./routes/referral.routes";
import adminUserRoutes from "./routes/adminUser.routes";
import adminStatsRoutes from "./routes/adminStats.routes";
import adminMiningRoutes from "./routes/adminMining";
import miningRoutes from "./routes/mining";
import depositRoutesNew from "./routes/deposit.routes";
import achievementsRoutes from "./routes/achievements.routes";
import notificationRoutes from "./routes/notifications.routes";
import tasksRoutes from "./routes/tasks.routes";
import streaksRoutes from "./routes/streaks.routes";
import loyaltyRoutes from "./routes/loyalty.routes";
import onboardingRoutes from "./routes/onboarding.routes";
import loanRoutes from "./routes/loan.routes";
import userStatsRoutes from "./routes/userStats.routes";
import { rewardSyncRoutes } from "./routes/rewardSync.routes";
import rbacRoutes from "./routes/rbac.routes";
import { loginController, registerController } from "./controllers/auth.controller";
import stakingRoutes from "./routes/staking.routes";
import adminLogRoutes from "./routes/adminLog.routes"; // ✅ NEW

export async function registerRoutes(app: Express): Promise<Server> {
  // New wallet module routes (must be before general /api routes)
  app.use("/api/wallet-module", generalLimiter, walletSimpleRoutes);

  // Core API routes
  app.use("/api/wallet", generalLimiter, walletRoutes);
  app.use("/api/checkin", generalLimiter, checkinRoutes);
  app.use("/api/rbac", generalLimiter, roleManagementRoutes);
  app.use("/api/user", generalLimiter, userRoutes);
  app.use("/api/referrals", generalLimiter, referralRoutes);

  // Auth routes
  app.post("/api/auth/register", async (req, res): Promise<void> => {
    try {
      const { email, password, referredBy } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const newUser = await storage.createUser({
        email,
        password,
        referredBy: referredBy || null,
      });

      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({
        message: "User created successfully",
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", loginController);
  app.post("/api/auth/register", registerController);
  app.use("/api/auth", rbacRoutes);

  // Protected route example
  app.get("/api/protected", authenticateToken, async (req: AuthenticatedRequest, res) => {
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
        message: "Access granted to protected route",
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Protected route error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin + Feature Routes
  app.use("/api/user", userRoutes);
  app.use("/api/user", userStatsRoutes);
  app.use("/api/rewards", rewardSyncRoutes);
  app.use("/api/admin", adminUserRoutes);
  app.use("/api/admin", adminStatsRoutes);
  app.use("/api/admin", (await import("./routes/suspicious.routes")).default);
  app.use("/api/referrals", referralRoutes);
  app.use("/api/admin", adminMiningRoutes);
  app.use("/api/admin-logs", adminLogRoutes); // ✅ NEW ROUTE REGISTERED HERE
  app.use("/api/deposit", depositRoutesNew);
  app.use("/api/withdrawal", (await import("./routes/withdrawal.routes")).default);
  app.use("/api/achievements", achievementsRoutes);
  app.use("/api/tasks", tasksRoutes);
  app.use("/api/streaks", streaksRoutes);
  app.use("/api/loyalty", loyaltyRoutes);
  app.use("/api/onboarding", onboardingRoutes);
  app.use("/api/loan", loanRoutes);
  app.use("/api", miningRoutes);
  app.use("/api", stakingRoutes);
  app.use("/api/notifications", notificationRoutes);

  const httpServer = createServer(app);
  const { notificationService } = await import('./services/notificationService');
  await notificationService.initializeWebSocket(httpServer);

  return httpServer;
}
