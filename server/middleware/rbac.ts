import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { storage } from "../storage";

// Define all possible permissions in the system
export const PERMISSIONS = {
  // User Management
  VIEW_USERS: "VIEW_USERS",
  CREATE_USERS: "CREATE_USERS", 
  UPDATE_USERS: "UPDATE_USERS",
  DELETE_USERS: "DELETE_USERS",
  MANAGE_USER_ROLES: "MANAGE_USER_ROLES",

  // Financial Operations
  VIEW_FINANCES: "VIEW_FINANCES",
  MANAGE_DEPOSITS: "MANAGE_DEPOSITS",
  VIEW_DEPOSITS: "VIEW_DEPOSITS",
  MANAGE_WITHDRAWALS: "MANAGE_WITHDRAWALS",
  FINANCIAL_TRANSACTIONS: "FINANCIAL_TRANSACTIONS",
  APPROVE_WITHDRAWALS: "APPROVE_WITHDRAWALS",
  VIEW_FINANCIAL_REPORTS: "VIEW_FINANCIAL_REPORTS",
  
  // Wallet Operations
  VIEW_WALLET: "VIEW_WALLET",
  CREATE_DEPOSITS: "CREATE_DEPOSITS",
  CREATE_WITHDRAWALS: "CREATE_WITHDRAWALS",

  // Staking Operations
  VIEW_STAKES: "VIEW_STAKES",
  CREATE_STAKES: "CREATE_STAKES",
  MANAGE_STAKING_TIERS: "MANAGE_STAKING_TIERS",
  DELETE_STAKING_TIERS: "DELETE_STAKING_TIERS",
  VIEW_STAKING_ANALYTICS: "VIEW_STAKING_ANALYTICS",

  // Mining Operations
  VIEW_MINING: "VIEW_MINING",
  START_MINING: "START_MINING",
  CLAIM_MINING: "CLAIM_MINING",
  MINING_BOOST: "MINING_BOOST",

  // KYC Operations
  VIEW_KYC: "VIEW_KYC",
  SUBMIT_KYC: "SUBMIT_KYC",
  APPROVE_KYC: "APPROVE_KYC",
  REJECT_KYC: "REJECT_KYC",

  // Loyalty & Rewards
  VIEW_LOYALTY: "VIEW_LOYALTY",
  MANAGE_LOYALTY: "MANAGE_LOYALTY",
  UPDATE_LOYALTY_SCORES: "UPDATE_LOYALTY_SCORES",

  // Tasks & Check-ins
  VIEW_TASKS: "VIEW_TASKS",
  SUBMIT_TASKS: "SUBMIT_TASKS",
  APPROVE_TASKS: "APPROVE_TASKS",
  REJECT_TASKS: "REJECT_TASKS",
  DAILY_CHECKIN: "DAILY_CHECKIN",

  // Loans
  VIEW_LOANS: "VIEW_LOANS",
  REQUEST_LOANS: "REQUEST_LOANS",
  APPROVE_LOANS: "APPROVE_LOANS",
  REJECT_LOANS: "REJECT_LOANS",

  // Admin Operations
  ADMIN_ACCESS: "ADMIN_ACCESS",
  SYSTEM_SETTINGS: "SYSTEM_SETTINGS",
  VIEW_ANALYTICS: "VIEW_ANALYTICS",
  RATE_LIMIT_MANAGEMENT: "RATE_LIMIT_MANAGEMENT",
  PLATFORM_MANAGEMENT: "PLATFORM_MANAGEMENT",

  // Content Management
  MANAGE_ANNOUNCEMENTS: "MANAGE_ANNOUNCEMENTS",
  MODERATE_CONTENT: "MODERATE_CONTENT",

  // Support Operations
  VIEW_SUPPORT_TICKETS: "VIEW_SUPPORT_TICKETS",
  RESPOND_SUPPORT: "RESPOND_SUPPORT",
} as const;

export const ROLE_PERMISSIONS = {
  user: [
    PERMISSIONS.VIEW_FINANCES,
    PERMISSIONS.FINANCIAL_TRANSACTIONS,
    PERMISSIONS.VIEW_STAKES,
    PERMISSIONS.CREATE_STAKES,
    PERMISSIONS.VIEW_MINING,
    PERMISSIONS.START_MINING,
    PERMISSIONS.CLAIM_MINING,
    PERMISSIONS.VIEW_KYC,
    PERMISSIONS.SUBMIT_KYC,
    PERMISSIONS.VIEW_LOYALTY,
    PERMISSIONS.VIEW_TASKS,
    PERMISSIONS.SUBMIT_TASKS,
    PERMISSIONS.DAILY_CHECKIN,
    PERMISSIONS.VIEW_LOANS,
    PERMISSIONS.REQUEST_LOANS,
  ],
  vip: [
    PERMISSIONS.VIEW_FINANCES,
    PERMISSIONS.FINANCIAL_TRANSACTIONS,
    PERMISSIONS.VIEW_STAKES,
    PERMISSIONS.CREATE_STAKES,
    PERMISSIONS.VIEW_MINING,
    PERMISSIONS.START_MINING,
    PERMISSIONS.CLAIM_MINING,
    PERMISSIONS.MINING_BOOST,
    PERMISSIONS.VIEW_KYC,
    PERMISSIONS.SUBMIT_KYC,
    PERMISSIONS.VIEW_LOYALTY,
    PERMISSIONS.VIEW_TASKS,
    PERMISSIONS.SUBMIT_TASKS,
    PERMISSIONS.DAILY_CHECKIN,
    PERMISSIONS.VIEW_LOANS,
    PERMISSIONS.REQUEST_LOANS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  moderator: [
    PERMISSIONS.VIEW_FINANCES,
    PERMISSIONS.FINANCIAL_TRANSACTIONS,
    PERMISSIONS.VIEW_STAKES,
    PERMISSIONS.CREATE_STAKES,
    PERMISSIONS.VIEW_MINING,
    PERMISSIONS.START_MINING,
    PERMISSIONS.CLAIM_MINING,
    PERMISSIONS.MINING_BOOST,
    PERMISSIONS.VIEW_KYC,
    PERMISSIONS.SUBMIT_KYC,
    PERMISSIONS.APPROVE_KYC,
    PERMISSIONS.REJECT_KYC,
    PERMISSIONS.VIEW_LOYALTY,
    PERMISSIONS.VIEW_TASKS,
    PERMISSIONS.SUBMIT_TASKS,
    PERMISSIONS.APPROVE_TASKS,
    PERMISSIONS.REJECT_TASKS,
    PERMISSIONS.DAILY_CHECKIN,
    PERMISSIONS.VIEW_LOANS,
    PERMISSIONS.REQUEST_LOANS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_SUPPORT_TICKETS,
    PERMISSIONS.RESPOND_SUPPORT,
    PERMISSIONS.MODERATE_CONTENT,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  admin: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USERS,
    PERMISSIONS.UPDATE_USERS,
    PERMISSIONS.DELETE_USERS,
    PERMISSIONS.MANAGE_USER_ROLES,
    PERMISSIONS.VIEW_FINANCES,
    PERMISSIONS.MANAGE_DEPOSITS,
    PERMISSIONS.MANAGE_WITHDRAWALS,
    PERMISSIONS.APPROVE_WITHDRAWALS,
    PERMISSIONS.FINANCIAL_TRANSACTIONS,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    PERMISSIONS.VIEW_STAKES,
    PERMISSIONS.CREATE_STAKES,
    PERMISSIONS.MANAGE_STAKING_TIERS,
    PERMISSIONS.DELETE_STAKING_TIERS,
    PERMISSIONS.VIEW_STAKING_ANALYTICS,
    PERMISSIONS.VIEW_MINING,
    PERMISSIONS.START_MINING,
    PERMISSIONS.CLAIM_MINING,
    PERMISSIONS.MINING_BOOST,
    PERMISSIONS.VIEW_KYC,
    PERMISSIONS.SUBMIT_KYC,
    PERMISSIONS.APPROVE_KYC,
    PERMISSIONS.REJECT_KYC,
    PERMISSIONS.VIEW_LOYALTY,
    PERMISSIONS.MANAGE_LOYALTY,
    PERMISSIONS.UPDATE_LOYALTY_SCORES,
    PERMISSIONS.VIEW_TASKS,
    PERMISSIONS.SUBMIT_TASKS,
    PERMISSIONS.APPROVE_TASKS,
    PERMISSIONS.REJECT_TASKS,
    PERMISSIONS.DAILY_CHECKIN,
    PERMISSIONS.VIEW_LOANS,
    PERMISSIONS.REQUEST_LOANS,
    PERMISSIONS.APPROVE_LOANS,
    PERMISSIONS.REJECT_LOANS,
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.SYSTEM_SETTINGS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.RATE_LIMIT_MANAGEMENT,
    PERMISSIONS.PLATFORM_MANAGEMENT,
    PERMISSIONS.MANAGE_ANNOUNCEMENTS,
    PERMISSIONS.MODERATE_CONTENT,
    PERMISSIONS.VIEW_SUPPORT_TICKETS,
    PERMISSIONS.RESPOND_SUPPORT,
  ],
} as const;

export type Role = keyof typeof ROLE_PERMISSIONS;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Middleware to check if user has required permission with admin enhancements
export function requirePermission(permission: Permission) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Admin bypass: Allow admin users full dashboard access regardless of KYC status
      if (user.role === 'admin') {
        console.log(`[ADMIN ACCESS] Admin ${user.email} accessing ${permission} at ${new Date().toISOString()}`);
        next();
        return;
      }

      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive" });
      }

      // Check if user has the required permission
      const userPermissions = assignRolePermissions(user.role as Role);
      if (!userPermissions.includes(permission)) {
        return res.status(403).json({
          error: "Insufficient permissions",
          required: permission,
          userRole: user.role,
        });
      }

      next();
    } catch (error) {
      console.error("Permission check error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}

// Middleware to check if user has any of the required permissions
export function requireAnyPermission(permissions: Permission[]) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive" });
      }

      if (user.isSuspicious) {
        return res
          .status(403)
          .json({ error: "Account is flagged for suspicious activity" });
      }

      const userPermissions = assignRolePermissions(user.role as Role);
      const hasPermission = permissions.some((permission) =>
        userPermissions.includes(permission),
      );

      if (!hasPermission) {
        return res.status(403).json({
          error: "Insufficient permissions",
          required: permissions,
          userRole: user.role,
        });
      }

      next();
    } catch (error) {
      console.error("Permission check error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}

// Middleware to check if user has specific role
export function requireRole(role: Role) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive" });
      }

      if (user.role !== role) {
        return res.status(403).json({
          error: "Insufficient role",
          required: role,
          userRole: user.role,
        });
      }

      next();
    } catch (error) {
      console.error("Role check error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}

// Utility function to assign role permissions to user
export function assignRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.user;
}

// Utility function to check if user can access resource
export async function canUserAccess(
  userId: number,
  permission: Permission,
): Promise<boolean> {
  try {
    const user = await storage.getUser(userId);
    if (!user || !user.isActive) {
      return false;
    }

    const userPermissions = assignRolePermissions(user.role as Role);
    return userPermissions.includes(permission);
  } catch (error) {
    console.error("Access check error:", error);
    return false;
  }
}