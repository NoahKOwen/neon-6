// server/routes/auth.ts

import express from "express";
import { Request, Response, NextFunction } from "express";
import { verifyToken, JWTPayload } from "../utils/jwt";

const router = express.Router(); // ✅ Define router

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

// Auth middleware
export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  console.log(`[AUTH] Request to ${req.path} - Token present: ${!!token}`);

  if (!token) {
    console.log(`[AUTH] No token provided for ${req.path}`);
    res.status(401).json({ message: "Access token required" });
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    console.log(`[AUTH] Token verified for user ${decoded.userId}`);
    next();
  } catch (error: any) {
    console.error(
      `[AUTH] Token verification failed for ${req.path}: ${error.message}`,
    );
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

// ✅ You can define auth-related routes here too (optional)
// Example route:
// router.get("/test", authenticateToken, (req, res) => res.json({ message: "Protected route" }));

export default router;
