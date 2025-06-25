import { Response } from 'express';
import { db } from '../db';
import { users } from '@shared/schema';
import { eq, desc } from 'drizzle-orm';
import { AuthenticatedRequest } from '../middleware/auth';
import { assignRolePermissions, Role } from '../middleware/rbac';

// GET /api/admin/users - Get all users
export const getAllUsers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        kycStatus: users.kycStatus,
        createdAt: users.createdAt,
        isSuspicious: users.isSuspicious,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    // Add permissions for each user based on their role
    const usersWithPermissions = allUsers.map(user => ({
      ...user,
      permissions: assignRolePermissions(user.role as Role),
    }));

    res.json(usersWithPermissions);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/admin/users/:id/role - Update user role
export const updateUserRole = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;
    const currentUserId = req.user!.userId;

    // Validation
    if (!role || !['user', 'vip', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role provided' });
    }

    // Prevent self-modification
    if (userId === currentUserId) {
      return res.status(403).json({ error: 'Cannot modify your own role' });
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (targetUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get current user to check permissions
    const currentUser = await db
      .select()
      .from(users)
      .where(eq(users.id, currentUserId))
      .limit(1);

    if (currentUser.length === 0) {
      return res.status(404).json({ error: 'Current user not found' });
    }

    // Additional security: Only admins can promote to admin role
    if (role === 'admin' && currentUser[0].role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can promote users to admin role' });
    }

    // Update the user role
    await db
      .update(users)
      .set({ 
        role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // Log the action
    console.log(`User ${currentUser[0].email} changed role of user ${targetUser[0].email} to ${role}`);

    res.json({ 
      message: 'User role updated successfully',
      user: {
        id: userId,
        email: targetUser[0].email,
        role,
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// PATCH /api/admin/users/:id/status - Toggle user active status
export const toggleUserStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { isActive } = req.body;
    const currentUserId = req.user!.userId;

    // Validation
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'isActive must be a boolean value' });
    }

    // Prevent self-modification
    if (userId === currentUserId) {
      return res.status(403).json({ error: 'Cannot modify your own account status' });
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (targetUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get current user for logging
    const currentUser = await db
      .select()
      .from(users)
      .where(eq(users.id, currentUserId))
      .limit(1);

    // Update the user status
    await db
      .update(users)
      .set({ 
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // Log the action
    const action = isActive ? 'activated' : 'deactivated';
    console.log(`User ${currentUser[0].email} ${action} account for user ${targetUser[0].email}`);

    res.json({ 
      message: `User account ${action} successfully`,
      user: {
        id: userId,
        email: targetUser[0].email,
        isActive,
      }
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/admin/users/:id/activate - Activate a specific user account
export const activateUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const currentUserId = req.user!.userId;

    // Prevent self-modification
    if (userId === currentUserId) {
      return res.status(403).json({ error: 'Cannot activate your own account' });
    }

    // Check if target user exists
    const targetUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (targetUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get current user for logging
    const currentUser = await db
      .select()
      .from(users)
      .where(eq(users.id, currentUserId))
      .limit(1);

    // Activate the user
    await db
      .update(users)
      .set({ 
        isActive: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    console.log(`Admin ${currentUser[0].email} activated account for user ${targetUser[0].email}`);

    res.json({ 
      message: 'User account activated successfully',
      user: {
        id: userId,
        email: targetUser[0].email,
        isActive: true,
      }
    });
  } catch (error) {
    console.error('Error activating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/admin/users/:id/status - Get detailed user status
export const getUserStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);

    // Check if user exists and get detailed status
    const user = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        kycStatus: users.kycStatus,
        isSuspicious: users.isSuspicious,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userStatus = user[0];
    const permissions = assignRolePermissions(userStatus.role as Role);

    res.json({
      user: userStatus,
      permissions,
      canAccessSystem: userStatus.isActive && !userStatus.isSuspicious,
      statusSummary: {
        active: userStatus.isActive,
        verified: userStatus.kycStatus === 'approved',
        suspicious: userStatus.isSuspicious,
        role: userStatus.role,
      }
    });
  } catch (error) {
    console.error('Error fetching user status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/admin/users/:id/permissions - Get user permissions
export const getUserPermissions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);

    // Check if user exists
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const permissions = assignRolePermissions(user[0].role as Role);

    res.json({
      userId,
      email: user[0].email,
      role: user[0].role,
      permissions,
    });
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};