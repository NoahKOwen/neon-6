import { Request, Response } from "express";

export interface RateLimitLog {
  ip: string;
  endpoint: string;
  timestamp: Date;
  userAgent?: string;
  userId?: number;
}

// In-memory storage for rate limit violations (in production, use Redis or database)
const rateLimitViolations: RateLimitLog[] = [];

export function logRateLimitViolation(req: Request, res: Response): void {
  const log: RateLimitLog = {
    ip: req.ip || req.connection.remoteAddress || "unknown",
    endpoint: `${req.method} ${req.path}`,
    timestamp: new Date(),
    userAgent: req.get("User-Agent"),
  };

  // Try to extract userId from token if available
  const authHeader = req.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      // Note: In production, you might want to decode the JWT to get userId
      // For now, we'll just log that auth was attempted
      log.userId = -1; // Placeholder for authenticated requests
    } catch (error) {
      // Token might be invalid, ignore
    }
  }

  rateLimitViolations.push(log);

  // Keep only last 1000 violations to prevent memory issues
  if (rateLimitViolations.length > 1000) {
    rateLimitViolations.splice(0, rateLimitViolations.length - 1000);
  }

  console.warn(
    `Rate limit violation: ${log.ip} - ${log.endpoint} at ${log.timestamp.toISOString()}`,
  );
}

export function getRateLimitViolations(limit: number = 100): RateLimitLog[] {
  return rateLimitViolations.slice(-limit);
}

export function getRateLimitViolationsByIP(
  ip: string,
  limit: number = 50,
): RateLimitLog[] {
  return rateLimitViolations.filter((log) => log.ip === ip).slice(-limit);
}

export function clearOldViolations(olderThanHours: number = 24): number {
  const cutoffTime = new Date(Date.now() - olderThanHours * 60 * 60 * 1000);
  const initialLength = rateLimitViolations.length;

  while (
    rateLimitViolations.length > 0 &&
    rateLimitViolations[0].timestamp < cutoffTime
  ) {
    rateLimitViolations.shift();
  }

  return initialLength - rateLimitViolations.length;
}
