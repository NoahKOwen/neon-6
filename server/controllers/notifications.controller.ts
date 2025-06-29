import { Request, Response } from 'express';
import { notificationService } from '../services/notificationService';
import { AuthenticatedRequest } from '../middleware/auth';

export async function getUserNotifications(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = (req.user as any).userId;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const notifications = await notificationService.getUserNotifications(userId, limit, offset);

    return res.status(200).json({
      success: true,
      data: notifications,
      meta: {
        limit,
        offset,
        count: notifications.length
      }
    });
  } catch (error) {
    console.error('[NotificationController] Error fetching notifications:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch notifications'
    });
  }
}

export async function getUnreadCount(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = (req.user as any).userId;
    const count = await notificationService.getUnreadCount(userId);

    return res.status(200).json({
      success: true,
      data: { unreadCount: count }
    });
  } catch (error) {
    console.error('[NotificationController] Error getting unread count:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get unread count'
    });
  }
}

export async function markAsRead(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = (req.user as any).userId;
    const { notificationId } = req.params;

    if (!notificationId) {
      return res.status(400).json({
        success: false,
        error: 'Notification ID is required'
      });
    }

    const success = await notificationService.markAsRead(notificationId, userId);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found or unauthorized'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('[NotificationController] Error marking notification as read:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read'
    });
  }
}

export async function markAllAsRead(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = (req.user as any).userId;
    const updatedCount = await notificationService.markAllAsRead(userId);

    return res.status(200).json({
      success: true,
      message: `${updatedCount} notifications marked as read`,
      data: { updatedCount }
    });
  } catch (error) {
    console.error('[NotificationController] Error marking all notifications as read:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to mark all notifications as read'
    });
  }
}

// Admin-only endpoints
export async function createNotification(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId, title, message, type, category, priority, data } = req.body;

    if (!userId || !title || !message || !type || !category) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: userId, title, message, type, category'
      });
    }

    const notification = await notificationService.createNotification({
      userId,
      title,
      message,
      type,
      category,
      priority: priority || 'normal',
      data
    });

    return res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification created successfully'
    });
  } catch (error) {
    console.error('[NotificationController] Error creating notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create notification'
    });
  }
}

export async function getConnectionStats(req: AuthenticatedRequest, res: Response) {
  try {
    const stats = notificationService.getConnectionStats();

    return res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('[NotificationController] Error getting connection stats:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get connection stats'
    });
  }
}

// Test notification endpoint for development
export async function sendTestNotification(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = (req.user as any).userId;
    
    const notification = await notificationService.createNotification({
      userId,
      title: 'Test Notification',
      message: 'This is a test notification from the XNRT Platform.',
      type: 'admin',
      category: 'info',
      priority: 'normal',
      data: { isTest: true, timestamp: new Date().toISOString() }
    });

    return res.status(200).json({
      success: true,
      data: notification,
      message: 'Test notification sent successfully'
    });
  } catch (error) {
    console.error('[NotificationController] Error sending test notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to send test notification'
    });
  }
}