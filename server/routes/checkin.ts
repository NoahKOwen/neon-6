import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { dailyCheckins, xnrtWallets } from "@shared/schema";
import { eq, and, gte, lt } from "drizzle-orm";

const router = Router();

// GET /checkin/status - Check if user has checked in today
router.get("/status", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const userId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    console.log(`[CHECKIN] Checking status for user ${userId}`);

    const todayCheckin = await db.select()
      .from(dailyCheckins)
      .where(
        and(
          eq(dailyCheckins.userId, userId),
          gte(dailyCheckins.checkinDate, today),
          lt(dailyCheckins.checkinDate, tomorrow)
        )
      )
      .limit(1);

    res.json({ 
      hasCheckedIn: todayCheckin.length > 0,
      lastCheckin: todayCheckin.length > 0 ? todayCheckin[0].checkinDate : null
    });
  } catch (error: any) {
    console.error("[CHECKIN] Error checking status:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

// POST /checkin - Perform daily check-in
router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Check if already checked in today
    const todayCheckin = await db.select()
      .from(dailyCheckins)
      .where(
        and(
          eq(dailyCheckins.userId, userId),
          gte(dailyCheckins.checkinDate, today),
          lt(dailyCheckins.checkinDate, tomorrow)
        )
      )
      .limit(1);

    if (todayCheckin.length > 0) {
      return res.status(400).json({ message: "Already checked in today" });
    }

    // Create check-in record
    const reward = 1; // 1 XNRT reward
    await db.insert(dailyCheckins).values({
      userId,
      checkinDate: new Date(),
      reward,
    });

    // Update wallet balance
    const wallet = await db.select().from(xnrtWallets).where(eq(xnrtWallets.userId, userId)).limit(1);
    if (wallet.length > 0) {
      await db.update(xnrtWallets)
        .set({ balance: wallet[0].balance + reward })
        .where(eq(xnrtWallets.userId, userId));
    } else {
      // Create wallet if it doesn't exist
      await db.insert(xnrtWallets).values({
        userId,
        balance: reward,
      });
    }

    res.json({ 
      message: "Check-in successful",
      reward,
      newBalance: (wallet[0]?.balance || 0) + reward
    });
  } catch (error: any) {
    console.error("[CHECKIN] Error performing check-in:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

export default router;