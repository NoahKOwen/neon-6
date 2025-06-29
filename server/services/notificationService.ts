import { WebSocketServer } from 'ws';
import { db } from '../db';
import { notifications, type InsertNotification, type Notification } from '@shared/schema';
import { eq, desc, count, and } from 'drizzle-orm';
import { Server } from 'http';

export interface NotificationParams {
  userId: number;
  title: string;
  message: string;
  type: 'deposit' | 'reward' | 'stake' | 'kyc' | 'loan' | 'achievement' | 'mining' | 'admin';
  category: 'info' | 'alert' | 'success' | 'warning' | 'error';
  priority?: 'normal' | 'high' | 'urgent';
  data?: any;
}

class NotificationService {
  private wss: WebSocketServer | null = null;
  private connections = new Map<number, Set<any>>(); // userId -> WebSocket connections

  async initializeWebSocket(server: Server): Promise<void> {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws/notifications'
    });

    this.wss.on('connection', (ws, req) => {
      console.log('[NotificationService] WebSocket connection established');
      
      // Extract user ID from token or query params
      const urlParams = new URL(req.url!, `http://${req.headers.host}`);
      const userId = urlParams.searchParams.get('userId');
      
      if (!userId) {
        ws.close(1000, 'Missing user ID');
        return;
      }

      const userIdNum = parseInt(userId, 10);
      if (isNaN(userIdNum)) {
        ws.close(1000, 'Invalid user ID');
        return;
      }

      // Add connection to user's connection set
      if (!this.connections.has(userIdNum)) {
        this.connections.set(userIdNum, new Set());
      }
      this.connections.get(userIdNum)!.add(ws);

      console.log(`[NotificationService] User ${userIdNum} connected. Total connections: ${this.connections.get(userIdNum)?.size}`);

      ws.on('close', () => {
        // Remove connection from user's set
        const userConnections = this.connections.get(userIdNum);
        if (userConnections) {
          userConnections.delete(ws);
          if (userConnections.size === 0) {
            this.connections.delete(userIdNum);
          }
        }
        console.log(`[NotificationService] User ${userIdNum} disconnected`);
      });

      ws.on('error', (error) => {
        console.error(`[NotificationService] WebSocket error for user ${userIdNum}:`, error);
      });
    });

    console.log('[NotificationService] WebSocket server initialized on /ws/notifications');
  }

  private broadcastToUser(userId: number, notification: Notification): void {
    const userConnections = this.connections.get(userId);
    if (!userConnections || userConnections.size === 0) {
      console.log(`[NotificationService] No active connections for user ${userId}`);
      return;
    }

    const message = JSON.stringify({
      type: 'notification',
      payload: notification
    });

    // Broadcast to all user connections
    for (const [userIdKey, connections] of this.connections.entries()) {
      if (userIdKey === userId) {
        connections.forEach(ws => {
          if (ws.readyState === 1) { // WebSocket.OPEN
            try {
              ws.send(message);
              console.log(`[NotificationService] Sent notification to user ${userId}`);
            } catch (error) {
              console.error(`[NotificationService] Failed to send to user ${userId}:`, error);
            }
          }
        });
      }
    }
  }

  async createNotification(params: NotificationParams): Promise<Notification> {
    try {
      const notificationData: InsertNotification = {
        userId: params.userId,
        title: params.title,
        message: params.message,
        type: params.type,
        category: params.category,
        priority: params.priority || 'normal',
        data: params.data || null,
        isRead: false
      };

      const [notification] = await db
        .insert(notifications)
        .values(notificationData)
        .returning();

      console.log(`[NotificationService] Created notification for user ${params.userId}: ${params.title}`);

      // Broadcast to connected clients
      this.broadcastToUser(params.userId, notification);

      return notification;
    } catch (error) {
      console.error('[NotificationService] Error creating notification:', error);
      throw error;
    }
  }

  async getUserNotifications(userId: number, limit = 50, offset = 0): Promise<Notification[]> {
    try {
      return await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt))
        .limit(limit)
        .offset(offset);
    } catch (error) {
      console.error('[NotificationService] Error fetching user notifications:', error);
      throw error;
    }
  }

  async getUnreadCount(userId: number): Promise<number> {
    try {
      const [result] = await db
        .select({ count: count() })
        .from(notifications)
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));

      return result?.count || 0;
    } catch (error) {
      console.error('[NotificationService] Error getting unread count:', error);
      throw error;
    }
  }

  async markAsRead(notificationId: string, userId: number): Promise<boolean> {
    try {
      const [updated] = await db
        .update(notifications)
        .set({ 
          isRead: true,
          updatedAt: new Date()
        })
        .where(and(
          eq(notifications.id, notificationId),
          eq(notifications.userId, userId)
        ))
        .returning();

      return !!updated;
    } catch (error) {
      console.error('[NotificationService] Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllAsRead(userId: number): Promise<number> {
    try {
      const result = await db
        .update(notifications)
        .set({ 
          isRead: true,
          updatedAt: new Date()
        })
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));

      return result.rowCount || 0;
    } catch (error) {
      console.error('[NotificationService] Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Convenience methods for common notification types
  async notifyStakeCreated(userId: number, stakePlan: string, amount: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: 'Stake Created Successfully',
      message: `Your ${stakePlan} stake of ${amount.toLocaleString()} XNRT has been created.`,
      type: 'stake',
      category: 'success',
      priority: 'normal',
      data: { stakePlan, amount }
    });
  }

  async notifyStakeMatured(userId: number, stakePlan: string, reward: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: 'Stake Matured!',
      message: `Your ${stakePlan} stake has matured. You earned ${reward.toLocaleString()} XNRT!`,
      type: 'stake',
      category: 'success',
      priority: 'high',
      data: { stakePlan, reward }
    });
  }

  async notifyDepositApproved(userId: number, amount: number, xnrtReceived: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: 'Deposit Approved',
      message: `Your deposit of $${amount} USDT has been approved. ${xnrtReceived.toLocaleString()} XNRT added to your wallet.`,
      type: 'deposit',
      category: 'success',
      priority: 'high',
      data: { amount, xnrtReceived }
    });
  }

  async notifyRewardEarned(userId: number, rewardType: string, amount: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: 'Reward Earned!',
      message: `You earned ${amount.toLocaleString()} XNRT from ${rewardType}.`,
      type: 'reward',
      category: 'success',
      priority: 'normal',
      data: { rewardType, amount }
    });
  }

  async notifyKYCUpdate(userId: number, status: 'approved' | 'rejected', reason?: string): Promise<Notification> {
    return this.createNotification({
      userId,
      title: `KYC ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: status === 'approved' 
        ? 'Your KYC verification has been approved. You now have full platform access.'
        : `Your KYC verification was rejected. ${reason || 'Please resubmit with correct documents.'}`,
      type: 'kyc',
      category: status === 'approved' ? 'success' : 'warning',
      priority: 'high',
      data: { status, reason }
    });
  }

  async notifyLoanUpdate(userId: number, status: 'approved' | 'rejected', amount?: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: `Loan ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: status === 'approved'
        ? `Your loan request for ${amount?.toLocaleString()} XNRT has been approved.`
        : 'Your loan request has been rejected. Please check eligibility requirements.',
      type: 'loan',
      category: status === 'approved' ? 'success' : 'warning',
      priority: 'high',
      data: { status, amount }
    });
  }

  async notifyAchievementUnlocked(userId: number, achievementName: string, reward: number): Promise<Notification> {
    return this.createNotification({
      userId,
      title: 'Achievement Unlocked!',
      message: `Congratulations! You unlocked "${achievementName}" and earned ${reward.toLocaleString()} XNRT.`,
      type: 'achievement',
      category: 'success',
      priority: 'normal',
      data: { achievementName, reward }
    });
  }

  async notifyMiningComplete(userId: number, earnedAmount: number, bonusAmount?: number): Promise<Notification> {
    const totalEarned = earnedAmount + (bonusAmount || 0);
    return this.createNotification({
      userId,
      title: 'Mining Session Complete',
      message: `Mining session completed! You earned ${totalEarned.toLocaleString()} XNRT${bonusAmount ? ` (${bonusAmount} bonus)` : ''}.`,
      type: 'mining',
      category: 'success',
      priority: 'normal',
      data: { earnedAmount, bonusAmount, totalEarned }
    });
  }

  async notifyAdminAlert(userId: number, title: string, message: string): Promise<Notification> {
    return this.createNotification({
      userId,
      title,
      message,
      type: 'admin',
      category: 'alert',
      priority: 'urgent',
      data: { isAdminNotification: true }
    });
  }

  // Get connection stats
  getConnectionStats() {
    const totalConnections = Array.from(this.connections.values())
      .reduce((sum, connections) => sum + connections.size, 0);
    
    return {
      connectedUsers: this.connections.size,
      totalConnections,
      connections: Array.from(this.connections.entries()).map(([userId, connections]) => ({
        userId,
        connectionCount: connections.size
      }))
    };
  }
}

export const notificationService = new NotificationService();