import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { createAdminLog } from "../services/logService"; // ✅ NEW

export const adminOnly = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user.userId),
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ✅ NEW: Admin Logger Middleware
export const adminLogger = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.method !== "GET") {
    await createAdminLog({
      adminId: req.user?.id,
      action: `${req.method} ${req.originalUrl}`,
      targetType: "API",
      targetId: req.body?.id || "unknown",
    });
  }
  next();
};
