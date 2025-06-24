import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { xnrtWallets } from "@shared/schema";
import { eq } from "drizzle-orm";

const router = Router();

// Get user's wallet balance
router.get(
  "/wallet",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const wallet = await db.query.xnrtWallets.findFirst({
        where: eq(xnrtWallets.userId, userId),
      });

      res.json({
        balance: wallet?.balance || 0,
        userId,
      });
    } catch (error) {
      console.error("Get wallet error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

export default router;
