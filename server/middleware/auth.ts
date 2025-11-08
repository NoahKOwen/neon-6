import { Request, Response, NextFunction } from "express";
import { verifyToken, JWTPayload } from "../utils/jwt";

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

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
    next(); // ✅ Proceed to next middleware
  } catch (error: any) {
    console.error(
      `[AUTH] Token verification failed for ${req.path}: ${error.message}`,
    );
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }
}
