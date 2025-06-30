import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { stakingPlans } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const createTierSchema = z.object({
  name: z.string().min(1, "Tier name is required"),
  durationDays: z.number().min(1, "Duration must be at least 1 day"),
  roiPercent: z.number().min(0, "ROI percent must be non-negative"),
});

// Admin: Create staking tier
router.post(
  "/admin/staking-tier",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Check if user is admin
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, req.user!.userId),
      });

      if (!user || user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = createTierSchema.parse(req.body);
      const { name, durationDays, roiPercent } = validatedData;

      const [tier] = await db
        .insert(stakingPlans)
        .values({
          tier: "Custom",
          name,
          durationDays,
          dailyRate: roiPercent / durationDays, // Convert total ROI to daily rate
          minXNRT: 1000,
          maxXNRT: 1000000,
          isActive: true
        })
        .returning();

      res.json({
        message: "Staking tier created successfully",
        tier,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          message: "Validation error",
          errors: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
      }

      console.error("Create staking tier error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
);

// Get all staking tiers (public)
router.get("/staking-tiers", async (req, res: Response) => {
  try {
    const tiers = await db.select().from(stakingPlans).where(eq(stakingPlans.isActive, true));
    res.json({ tiers });
  } catch (error) {
    console.error("Get staking tiers error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
