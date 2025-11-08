import { Router, Response } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import {
  requirePermission,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  assignRolePermissions,
  Role,
} from "../middleware/rbac";
import { storage } from "../storage";
import { db } from "../db";
import { users } from "../../shared/schema";
import { eq } from "drizzle-orm";

const router = Router();

// Get user's role and permissions
router.get(
  "/me",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        userId: user.id,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
        isActive: user.isActive,
        isSuspicious: user.isSuspicious,
        kycStatus: user.kycStatus,
      });
    } catch (error) {
      console.error("Error fetching user role info:", error);
      res.status(500).json({ error: "Failed to fetch user information" });
    }
  },
);

// Get all available roles and their permissions
router.get(
  "/roles",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_USERS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      res.json({
        roles: ROLE_PERMISSIONS,
        availablePermissions: Object.values(PERMISSIONS),
      });
    } catch (error) {
      console.error("Error fetching roles:", error);
      res.status(500).json({ error: "Failed to fetch roles" });
    }
  },
);

// Update user role (admin only)
router.patch(
  "/user/:userId/role",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_USERS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const { role } = req.body;

      if (!role || !Object.keys(ROLE_PERMISSIONS).includes(role)) {
        return res.status(400).json({ error: "Invalid role provided" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Prevent self-demotion from admin
      if (
        req.user?.userId === userId &&
        targetUser.role === "admin" &&
        role !== "admin"
      ) {
        return res
          .status(400)
          .json({ error: "Cannot demote yourself from admin role" });
      }

      // Assign new role permissions
      const newPermissions = assignRolePermissions(role as Role);

      await db
        .update(users)
        .set({
          role: role,
          permissions: newPermissions,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      res.json({
        message: "User role updated successfully",
        userId,
        newRole: role,
        newPermissions,
      });
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ error: "Failed to update user role" });
    }
  },
);

// Grant specific permission to user (admin only)
router.post(
  "/user/:userId/permissions",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_USERS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const { permission } = req.body;

      if (!permission || !Object.values(PERMISSIONS).includes(permission)) {
        return res.status(400).json({ error: "Invalid permission provided" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      const currentPermissions = targetUser.permissions || [];
      if (currentPermissions.includes(permission)) {
        return res
          .status(400)
          .json({ error: "User already has this permission" });
      }

      const updatedPermissions = [...currentPermissions, permission];

      await db
        .update(users)
        .set({
          permissions: updatedPermissions,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      res.json({
        message: "Permission granted successfully",
        userId,
        grantedPermission: permission,
        allPermissions: updatedPermissions,
      });
    } catch (error) {
      console.error("Error granting permission:", error);
      res.status(500).json({ error: "Failed to grant permission" });
    }
  },
);

// Revoke specific permission from user (admin only)
router.delete(
  "/user/:userId/permissions/:permission",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_USERS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const { permission } = req.params;

      if (!Object.values(PERMISSIONS).includes(permission as any)) {
        return res.status(400).json({ error: "Invalid permission provided" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      const currentPermissions = targetUser.permissions || [];
      if (!currentPermissions.includes(permission)) {
        return res
          .status(400)
          .json({ error: "User does not have this permission" });
      }

      const updatedPermissions = currentPermissions.filter(
        (p) => p !== permission,
      );

      await db
        .update(users)
        .set({
          permissions: updatedPermissions,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      res.json({
        message: "Permission revoked successfully",
        userId,
        revokedPermission: permission,
        remainingPermissions: updatedPermissions,
      });
    } catch (error) {
      console.error("Error revoking permission:", error);
      res.status(500).json({ error: "Failed to revoke permission" });
    }
  },
);

// Suspend/unsuspend user (admin/moderator only)
router.patch(
  "/user/:userId/status",
  authenticateToken,
  requirePermission(PERMISSIONS.USER_SUSPEND),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const { isActive, reason } = req.body;

      if (typeof isActive !== "boolean") {
        return res
          .status(400)
          .json({ error: "isActive must be a boolean value" });
      }

      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Prevent self-suspension
      if (req.user?.userId === userId) {
        return res
          .status(400)
          .json({ error: "Cannot suspend/unsuspend yourself" });
      }

      await db
        .update(users)
        .set({
          isActive: isActive,
          suspiciousReason: !isActive && reason ? reason : null,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      res.json({
        message: `User ${isActive ? "activated" : "suspended"} successfully`,
        userId,
        isActive,
        reason: reason || null,
      });
    } catch (error) {
      console.error("Error updating user status:", error);
      res.status(500).json({ error: "Failed to update user status" });
    }
  },
);

// Get all users with their roles and permissions (admin only)
router.get(
  "/users",
  authenticateToken,
  requirePermission(PERMISSIONS.ADMIN_USERS),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = (page - 1) * limit;

      const allUsers = await db
        .select({
          id: users.id,
          email: users.email,
          role: users.role,
          permissions: users.permissions,
          isActive: users.isActive,
          isSuspicious: users.isSuspicious,
          kycStatus: users.kycStatus,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .limit(limit)
        .offset(offset);

      const totalUsers = await db.select().from(users);

      res.json({
        users: allUsers,
        pagination: {
          page,
          limit,
          total: totalUsers.length,
          totalPages: Math.ceil(totalUsers.length / limit),
        },
      });
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  },
);

export default router;
