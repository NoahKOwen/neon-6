
import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { xnrtWallets, users } from "@shared/schema";
import { eq } from "drizzle-orm";

const router = Router();

// GET /wallet - Get user's wallet balance
router.get("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const userId = req.user.userId;
    
    console.log(`[WALLET] Fetching wallet for user ${userId}`);

    // Get or create wallet
    let wallet = await db.select().from(xnrtWallets).where(eq(xnrtWallets.userId, userId)).limit(1);
    
    if (wallet.length === 0) {
      // Create wallet if it doesn't exist
      const [newWallet] = await db.insert(xnrtWallets).values({
        userId,
        balance: 0,
      }).returning();
      wallet = [newWallet];
      console.log(`[WALLET] Created new wallet for user ${userId}`);
    }

    res.json({ 
      balance: wallet[0].balance,
      userId: wallet[0].userId
    });
  } catch (error: any) {
    console.error("[WALLET] Error fetching wallet:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

// POST /wallet/update - Update wallet balance (admin only)
router.post("/update", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, amount } = req.body;
    const currentUserId = req.user!.userId;
    
    // Check if user is admin
    const user = await db.select().from(users).where(eq(users.id, currentUserId)).limit(1);
    if (user.length === 0 || user[0].role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }

    // Update wallet
    await db.update(xnrtWallets)
      .set({ balance: amount })
      .where(eq(xnrtWallets.userId, userId));

    res.json({ message: "Wallet updated successfully" });
  } catch (error: any) {
    console.error("[WALLET] Error updating wallet:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

export default router;
