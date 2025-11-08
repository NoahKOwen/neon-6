import { Router, Response } from "express";
import { db } from "../db";
import { tasks, xnrtWallets } from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Validation schemas
const taskSubmissionSchema = z.object({
  description: z
    .string()
    .min(10, "Task description must be at least 10 characters"),
  proofUrl: z.string().url("Please provide a valid proof URL"),
  reward: z.number().min(1).max(100).optional().default(10), // Default 10 XNRT
});

const adminTaskUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

// POST /api/tasks - Submit task for approval
router.post(
  "/",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { description, proofUrl, reward } = taskSubmissionSchema.parse(
        req.body,
      );
      const userId = req.user!.userId;

      // Create task submission
      const [task] = await db
        .insert(tasks)
        .values({
          userId,
          description,
          proofUrl,
          reward,
          status: "pending",
        })
        .returning();

      res.json({
        message: "Task submitted successfully",
        task: {
          id: task.id,
          description: task.description,
          proofUrl: task.proofUrl,
          reward: task.reward,
          status: task.status,
          createdAt: task.createdAt,
        },
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Task submission error:", error);
      res.status(500).json({ error: "Failed to submit task" });
    }
  },
);

// GET /api/tasks - Get user's task history
router.get(
  "/",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const userTasks = await db
        .select()
        .from(tasks)
        .where(eq(tasks.userId, userId))
        .orderBy(tasks.createdAt);

      const stats = {
        total: userTasks.length,
        pending: userTasks.filter((task) => task.status === "pending").length,
        approved: userTasks.filter((task) => task.status === "approved").length,
        rejected: userTasks.filter((task) => task.status === "rejected").length,
        totalRewardsEarned: userTasks
          .filter((task) => task.status === "approved")
          .reduce((sum, task) => sum + (task.reward || 0), 0),
      };

      res.json({
        tasks: userTasks,
        stats,
      });
    } catch (error) {
      console.error("Get tasks error:", error);
      res.status(500).json({ error: "Failed to fetch task history" });
    }
  },
);

// GET /api/tasks/:id - Get specific task details
router.get(
  "/:id",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const userId = req.user!.userId;

      const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));

      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Check if user owns this task or is admin
      if (task.userId !== userId && req.user!.email !== "admin@xnrt.app") {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json({ task });
    } catch (error) {
      console.error("Get task details error:", error);
      res.status(500).json({ error: "Failed to fetch task details" });
    }
  },
);

export default router;
