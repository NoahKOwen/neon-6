import rateLimit from "express-rate-limit";
import { Request, Response } from "express";
import { logRateLimitViolation } from "../utils/rateLimitLogger";

// General rate limiter for all API routes
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later.",
    retryAfter: "15 minutes",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many requests from this IP, please try again later.",
      retryAfter: "15 minutes",
    });
  },
});

// Strict rate limiter for authentication routes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login/register attempts per windowMs
  message: {
    error: "Too many authentication attempts, please try again later.",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many authentication attempts, please try again later.",
      retryAfter: "15 minutes",
    });
  },
});

// Rate limiter for deposit/withdrawal operations
export const financialLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 financial operations per hour
  message: {
    error: "Too many financial operations, please try again later.",
    retryAfter: "1 hour",
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many financial operations, please try again later.",
      retryAfter: "1 hour",
    });
  },
});

// Rate limiter for mining operations
export const miningLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // Limit each IP to 10 mining operations per 5 minutes
  message: {
    error: "Too many mining operations, please slow down.",
    retryAfter: "5 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many mining operations, please slow down.",
      retryAfter: "5 minutes",
    });
  },
});

// Rate limiter for admin operations
export const adminLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 50, // Limit each IP to 50 admin operations per 10 minutes
  message: {
    error: "Too many admin operations, please slow down.",
    retryAfter: "10 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many admin operations, please slow down.",
      retryAfter: "10 minutes",
    });
  },
});

// Rate limiter for task submissions
export const taskLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 task submissions per hour
  message: {
    error: "Too many task submissions, please try again later.",
    retryAfter: "1 hour",
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logRateLimitViolation(req, res);
    res.status(429).json({
      error: "Too many task submissions, please try again later.",
      retryAfter: "1 hour",
    });
  },
});
