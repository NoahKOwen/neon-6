import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { storage } from "../storage";

// Define all possible permissions in the system
export const PERMISSIONS = {
  // Basic permissions
  BASIC_READ: "basic:read",
  BASIC_WRITE: "basic:write",

  // User management
  USER_CREATE: "user:create",
  USER_READ: "user:read",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",
  USER_SUSPEND: "user:suspend",

  // Financial operations
  FINANCE_DEPOSIT: "finance:deposit",
  FINANCE_WITHDRAW: "finance:withdraw",
  FINANCE_VIEW_ALL: "finance:view_all",
  FINANCE_APPROVE: "finance:approve",

  // Staking operations
  STAKE_CREATE: "stake:create",
  STAKE_VIEW: "stake:view",
  STAKE_MANAGE: "stake:manage",

  // Mining operations
  MINING_START: "mining:start",
  MINING_CLAIM: "mining:claim",
  MINING_VIEW_ALL: "mining:view_all",

  // KYC operations
  KYC_SUBMIT: "kyc:submit",
  KYC_REVIEW: "kyc:review",
  KYC_APPROVE: "kyc:approve",

  // Loan operations
  LOAN_REQUEST: "loan:request",
  LOAN_VIEW: "loan:view",
  LOAN_APPROVE: "loan:approve",

  // Task operations
  TASK_SUBMIT: "task:submit",
  TASK_VIEW: "task:view",
  TASK_APPROVE: "task:approve",

  // Admin operations
  ADMIN_PANEL: "admin:panel",
  ADMIN_SETTINGS: "admin:settings",
  ADMIN_ANALYTICS: "admin:analytics",
  ADMIN_RATE_LIMITS: "admin:rate_limits",
  ADMIN_USERS: "admin:users",

  // System operations
  SYSTEM_MAINTENANCE: "system:maintenance",
  SYSTEM_BACKUP: "system:backup",
} as const;

// Define role-based permission sets
const userPermissions = [
  PERMISSIONS.BASIC_READ,
  PERMISSIONS.BASIC_WRITE,
  PERMISSIONS.FINANCE_DEPOSIT,
  PERMISSIONS.FINANCE_WITHDRAW,
  PERMISSIONS.STAKE_CREATE,
  PERMISSIONS.STAKE_VIEW,
  PERMISSIONS.MINING_START,
  PERMISSIONS.MINING_CLAIM,
  PERMISSIONS.KYC_SUBMIT,
  PERMISSIONS.LOAN_REQUEST,
  PERMISSIONS.LOAN_VIEW,
  PERMISSIONS.TASK_SUBMIT,
  PERMISSIONS.TASK_VIEW,
];

export const ROLE_PERMISSIONS = {
  user: userPermissions,
  vip: [
    ...userPermissions,
    PERMISSIONS.FINANCE_VIEW_ALL,
    PERMISSIONS.MINING_VIEW_ALL,
  ],
  moderator: [
    ...userPermissions,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_SUSPEND,
    PERMISSIONS.KYC_REVIEW,
    PERMISSIONS.TASK_APPROVE,
    PERMISSIONS.ADMIN_ANALYTICS,
  ],
  admin: [...Object.values(PERMISSIONS)],
} as const;

export type Role = keyof typeof ROLE_PERMISSIONS;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Middleware to check if user has required permission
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

      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive" });
      }

      if (user.isSuspicious) {
        return res
          .status(403)
          .json({ error: "Account is flagged for suspicious activity" });
      }

      // Check if user has the required permission
      const userPermissions = user.permissions || [];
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

      const userPermissions = user.permissions || [];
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
    if (!user || !user.isActive || user.isSuspicious) {
      return false;
    }

    const userPermissions = user.permissions || [];
    return userPermissions.includes(permission);
  } catch (error) {
    console.error("Access check error:", error);
    return false;
  }
}
