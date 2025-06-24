import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, AuthenticatedRequest } from "./middleware/auth";
import authRoutes from "./routes/auth";
import depositRoutes from "./routes/deposit";
import walletRoutes from "./routes/wallet";
import stakingTierRoutes from "./routes/staking-tiers";
import stakeRoutes from "./routes/stake";
import withdrawalRoutes from "./routes/withdrawal";
import miningRoutes from "./routes/mining";
import kycRoutes from "./routes/kyc";
import loyaltyRoutes from "./routes/loyalty";
import loanRoutes from "./routes/loan";
import leaderboardRoutes from "./routes/leaderboard";
import taskRoutes from "./routes/task";
import checkinRoutes from "./routes/checkin";
import adminRoutes from "./routes/admin";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.use('/api/auth', authRoutes);
  
  // XNRT Platform routes
  app.use('/api', depositRoutes);
  app.use('/api', walletRoutes);
  app.use('/api', stakingTierRoutes);
  app.use('/api', stakeRoutes);
  app.use('/api', withdrawalRoutes);
  app.use('/api', miningRoutes);
  app.use('/api', kycRoutes);
  app.use('/api', loyaltyRoutes);
  app.use('/api/loan', loanRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/checkin', checkinRoutes);
  app.use('/api/admin', adminRoutes);

  // Protected route example
  app.get('/api/protected', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { password, ...userWithoutPassword } = user;
      res.json({
        message: 'Access granted to protected resource',
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Protected route error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
