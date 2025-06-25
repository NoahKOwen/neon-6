import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { adminLimiter } from '../middleware/rateLimiter';
import * as adminUserController from '../controllers/adminUser.controller';

const router = Router();

// Apply rate limiting and authentication to all admin user routes
router.use(adminLimiter);
router.use(authenticateToken);

// Get all users (admin only)
router.get(
  '/users',
  requirePermission('MANAGE_USER_ROLES'),
  adminUserController.getAllUsers
);

// Update user role (admin only)
router.put(
  '/users/:id/role',
  requirePermission('MANAGE_USER_ROLES'),
  adminUserController.updateUserRole
);

// Toggle user active status (admin only)
router.patch(
  '/users/:id/status',
  requirePermission('MANAGE_USER_ROLES'),
  adminUserController.toggleUserStatus
);

// Get user permissions (admin only)
router.get(
  '/users/:id/permissions',
  requirePermission('MANAGE_USER_ROLES'),
  adminUserController.getUserPermissions
);

export default router;