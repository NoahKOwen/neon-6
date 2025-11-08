import { Router } from 'express';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  createNotification,
  getConnectionStats,
  sendTestNotification
} from '../controllers/notifications.controller';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// User notification endpoints
router.get('/', getUserNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/:notificationId/read', markAsRead);
router.patch('/mark-all-read', markAllAsRead);
router.post('/test', sendTestNotification);

// Admin-only endpoints
router.post('/create', requirePermission('MANAGE_NOTIFICATIONS'), createNotification);
router.get('/admin/stats', requirePermission('VIEW_ADMIN_STATS'), getConnectionStats);

export default router;