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
import * as stakingController from "./controllers/staking.controller";
import referralRoutes from "./routes/referral.routes";
import adminUserRoutes from "./routes/adminUser.routes";
import adminStatsRoutes from "./routes/adminStats.routes";
import adminMiningRoutes from "./routes/adminMining";
import miningRoutes from "./routes/mining";
import depositRoutesNew from "./routes/deposit.routes"; // Corrected import
import achievementsRoutes from "./routes/achievements.routes";
import stakingRoutes from "./routes/staking.routes";
import stakingTiersRoutes from "./routes/staking-tiers";
import unifiedStakingRoutes from "./routes/unifiedStaking.routes";
import notificationRoutes from "./routes/notifications.routes";
import tasksRoutes from "./routes/tasks.routes";
import streaksRoutes from "./routes/streaks.routes";
import loyaltyRoutes from "./routes/loyalty.routes";
import onboardingRoutes from "./routes/onboarding.routes";
import loanRoutes from "./routes/loan.routes";
import userStatsRoutes from "./routes/userStats.routes";
import { rewardSyncRoutes } from "./routes/rewardSync.routes";
// import newStakingRoutes from "./routes/newStaking.routes"; // Temporarily disabled

export async function registerRoutes(app: Express): Promise<Server> {
  // New wallet module routes (must be before general /api routes)
  app.use("/api/wallet-module", generalLimiter, walletSimpleRoutes);

  // Core API routes
  app.use("/api/wallet", generalLimiter, walletRoutes);
  app.use("/api/checkin", generalLimiter, checkinRoutes);
  app.use("/api/rbac", generalLimiter, roleManagementRoutes);
  app.use("/api/user", generalLimiter, userRoutes);
  app.use("/api/referrals", generalLimiter, referralRoutes);

  // Staking routes (unified system)
  app.use("/api/unified", unifiedStakingRoutes);
  app.use("/api", stakingRoutes); // Keep legacy routes for compatibility

  // Auth routes
  app.post("/api/auth/register", async (req, res): Promise<void> => {
    try {
      const { email, password, referredBy } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create new user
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

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      // Get user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password using bcrypt
      const bcrypt = await import("bcrypt");
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate JWT token
      const { generateToken } = await import("./utils/jwt");
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role || "user",
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({
        message: "Login successful",
        token,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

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
  app.use("/api/user", userRoutes);
  app.use("/api/user", userStatsRoutes);
  app.use("/api/rewards", rewardSyncRoutes);
  app.use("/api/admin", adminUserRoutes);
  app.use("/api/admin", adminStatsRoutes);
  app.use("/api/referrals", referralRoutes);
  app.use("/api/admin", adminMiningRoutes);
  app.use("/api/deposit", depositRoutesNew); // Corrected usage
  app.use("/api/withdrawal", (await import("./routes/withdrawal.routes")).default);

  app.use("/api/achievements", achievementsRoutes);
  app.use("/api/tasks", tasksRoutes);
  app.use("/api/streaks", streaksRoutes);
  app.use("/api/loyalty", loyaltyRoutes);
  app.use("/api/onboarding", onboardingRoutes);
  app.use("/api/loan", loanRoutes);
  app.use("/api", miningRoutes);
  app.use("/api/staking", stakingRoutes);
  app.use("/api", stakingRoutes); // For direct API endpoints like /api/stakes, /api/stake
  app.use("/api", stakingTiersRoutes);
  // app.use("/api", newStakingRoutes); // New staking API endpoints - Temporarily disabled
  
  // Unified Staking Routes (prefixed to avoid conflicts)
  app.use("/api/unified", unifiedStakingRoutes);
  
  // Notification Routes
  app.use("/api/notifications", notificationRoutes);

  const httpServer = createServer(app);
  
  // Initialize WebSocket server for notifications
  const { notificationService } = await import('./services/notificationService');
  await notificationService.initializeWebSocket(httpServer);
  
  return httpServer;
}