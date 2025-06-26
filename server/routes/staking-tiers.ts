import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { stakingTiers } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { eq } from "drizzle-orm";

const router = Router();

// Get all staking tiers (public)
router.get("/staking-tiers", async (req, res: Response) => {
  try {
    const tiers = await db.select().from(stakingTiers);
    res.json({ tiers });
  } catch (error) {
    console.error("Get staking tiers error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Create staking tier (admin only)
router.post("/staking-tiers", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Check if user is admin
    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, req.user!.userId),
    });

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { name, durationDays, roiPercent, minAmount, maxAmount } = req.body;

    const newTier = await db.insert(stakingTiers).values({
      name,
      durationDays,
      roiPercent,
      minAmount,
      maxAmount
    }).returning();

    res.status(201).json({ tier: newTier[0] });
  } catch (error) {
    console.error("Create staking tier error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Delete staking tier (admin only)
router.delete("/staking-tiers/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Check if user is admin
    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, req.user!.userId),
    });

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const { id } = req.params;

    await db.delete(stakingTiers).where(eq(stakingTiers.id, parseInt(id)));

    res.json({ message: "Staking tier deleted successfully" });
  } catch (error) {
    console.error("Delete staking tier error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;