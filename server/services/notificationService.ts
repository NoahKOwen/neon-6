import { WebSocket, WebSocketServer } from 'ws';
import { db } from '../db';
import { notifications, userNotifications } from '@shared/schema';
import { AuthenticatedRequest } from '../middleware/auth';
import { eq, desc, and } from 'drizzle-orm';

export interface NotificationData {
  type: 'deposit_approved' | 'deposit_rejected' | 'stake_created' | 'stake_matured' | 'withdrawal_approved' | 'withdrawal_rejected' | 'reward_earned' | 'kyc_approved' | 'kyc_rejected' | 'loan_approved' | 'loan_rejected' | 'mining_complete' | 'referral_earned';
  title: string;
  message: string;
  data?: Record<string, any>;
  userId: number;
  priority: 'low' | 'medium' | 'high';
  category: 'financial' | 'reward' | 'system' | 'kyc' | 'loan';
}

class NotificationService {
  private wss: WebSocketServer | null = null;
  private connectedClients = new Map<number, WebSocket[]>();

  public initializeWebSocket(server: any) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/notifications' 
    });

    this.wss.on('connection', (ws: WebSocket, req) => {
      console.log('[NOTIFICATION] New WebSocket connection');
      
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString());
          
          if (data.type === 'auth' && data.userId) {
            this.addClient(data.userId, ws);
            ws.send(JSON.stringify({
              type: 'auth_success',
              message: 'Authenticated successfully'
            }));
          }
        } catch (error) {
          console.error('[NOTIFICATION] Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        this.removeClient(ws);
        console.log('[NOTIFICATION] WebSocket connection closed');
      });

      ws.on('error', (error) => {
        console.error('[NOTIFICATION] WebSocket error:', error);
        this.removeClient(ws);
      });
    });

    console.log('[NOTIFICATION] WebSocket server initialized on /notifications');
  }

  private addClient(userId: number, ws: WebSocket) {
    if (!this.connectedClients.has(userId)) {
      this.connectedClients.set(userId, []);
    }
    this.connectedClients.get(userId)!.push(ws);
    console.log(`[NOTIFICATION] User ${userId} connected`);
  }

  private removeClient(ws: WebSocket) {
    for (const [userId, clients] of this.connectedClients.entries()) {
      const index = clients.indexOf(ws);
      if (index !== -1) {
        clients.splice(index, 1);
        if (clients.length === 0) {
          this.connectedClients.delete(userId);
        }
        console.log(`[NOTIFICATION] User ${userId} disconnected`);
        break;
      }
    }
  }

  public async createNotification(notificationData: NotificationData) {
    try {
      // Save notification to database
      const [notification] = await db
        .insert(notifications)
        .values({
          type: notificationData.type,
          title: notificationData.title,
          message: notificationData.message,
          data: notificationData.data || {},
          priority: notificationData.priority,
          category: notificationData.category,
        })
        .returning();

      // Create user notification
      await db.insert(userNotifications).values({
        userId: notificationData.userId,
        notificationId: notification.id,
        isRead: false,
      });

      // Send real-time notification via WebSocket
      this.sendToUser(notificationData.userId, {
        id: notification.id,
        ...notificationData,
        timestamp: notification.createdAt,
      });

      console.log(`[NOTIFICATION] Created notification for user ${notificationData.userId}: ${notificationData.title}`);
      return notification;
    } catch (error) {
      console.error('[NOTIFICATION] Error creating notification:', error);
      throw error;
    }
  }

  private sendToUser(userId: number, data: any) {
    const clients = this.connectedClients.get(userId);
    if (clients && clients.length > 0) {
      const message = JSON.stringify({
        type: 'notification',
        ...data,
      });

      clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    }
  }

  // Predefined notification templates
  public async notifyDepositApproved(userId: number, amount: number, xnrtIssued: number) {
    return this.createNotification({
      type: 'deposit_approved',
      title: 'Deposit Approved',
      message: `Your deposit of $${amount} has been approved. ${xnrtIssued.toLocaleString()} XNRT has been credited to your wallet.`,
      data: { amount, xnrtIssued },
      userId,
      priority: 'high',
      category: 'financial',
    });
  }

  public async notifyDepositRejected(userId: number, amount: number, reason?: string) {
    return this.createNotification({
      type: 'deposit_rejected',
      title: 'Deposit Rejected',
      message: `Your deposit of $${amount} has been rejected.${reason ? ` Reason: ${reason}` : ''}`,
      data: { amount, reason },
      userId,
      priority: 'high',
      category: 'financial',
    });
  }

  public async notifyStakeCreated(userId: number, amount: number, planName: string, expectedReward: number) {
    return this.createNotification({
      type: 'stake_created',
      title: 'Stake Created',
      message: `You've successfully staked ${amount.toLocaleString()} XNRT in ${planName}. Expected reward: ${expectedReward.toLocaleString()} XNRT.`,
      data: { amount, planName, expectedReward },
      userId,
      priority: 'medium',
      category: 'financial',
    });
  }

  public async notifyStakeMatured(userId: number, amount: number, reward: number, planName: string) {
    return this.createNotification({
      type: 'stake_matured',
      title: 'Stake Matured',
      message: `Your ${planName} stake has matured! ${reward.toLocaleString()} XNRT has been credited to your wallet.`,
      data: { amount, reward, planName },
      userId,
      priority: 'high',
      category: 'reward',
    });
  }

  public async notifyWithdrawalApproved(userId: number, amount: number) {
    return this.createNotification({
      type: 'withdrawal_approved',
      title: 'Withdrawal Approved',
      message: `Your withdrawal request for ${amount.toLocaleString()} XNRT has been approved and processed.`,
      data: { amount },
      userId,
      priority: 'high',
      category: 'financial',
    });
  }

  public async notifyWithdrawalRejected(userId: number, amount: number, reason?: string) {
    return this.createNotification({
      type: 'withdrawal_rejected',
      title: 'Withdrawal Rejected',
      message: `Your withdrawal request for ${amount.toLocaleString()} XNRT has been rejected.${reason ? ` Reason: ${reason}` : ''}`,
      data: { amount, reason },
      userId,
      priority: 'high',
      category: 'financial',
    });
  }

  public async notifyRewardEarned(userId: number, amount: number, source: string) {
    return this.createNotification({
      type: 'reward_earned',
      title: 'Reward Earned',
      message: `You've earned ${amount.toLocaleString()} XNRT from ${source}!`,
      data: { amount, source },
      userId,
      priority: 'medium',
      category: 'reward',
    });
  }

  public async notifyKYCApproved(userId: number) {
    return this.createNotification({
      type: 'kyc_approved',
      title: 'KYC Approved',
      message: 'Your KYC verification has been approved. You now have access to all platform features.',
      userId,
      priority: 'high',
      category: 'kyc',
    });
  }

  public async notifyKYCRejected(userId: number, reason?: string) {
    return this.createNotification({
      type: 'kyc_rejected',
      title: 'KYC Rejected',
      message: `Your KYC verification has been rejected.${reason ? ` Reason: ${reason}` : ' Please resubmit with correct documents.'}`,
      data: { reason },
      userId,
      priority: 'high',
      category: 'kyc',
    });
  }

  public async notifyLoanApproved(userId: number, amount: number) {
    return this.createNotification({
      type: 'loan_approved',
      title: 'Loan Approved',
      message: `Your loan request for ${amount.toLocaleString()} XNRT has been approved and credited to your wallet.`,
      data: { amount },
      userId,
      priority: 'high',
      category: 'loan',
    });
  }

  public async notifyLoanRejected(userId: number, amount: number, reason?: string) {
    return this.createNotification({
      type: 'loan_rejected',
      title: 'Loan Rejected',
      message: `Your loan request for ${amount.toLocaleString()} XNRT has been rejected.${reason ? ` Reason: ${reason}` : ''}`,
      data: { amount, reason },
      userId,
      priority: 'medium',
      category: 'loan',
    });
  }

  public async notifyMiningComplete(userId: number, reward: number, sessionDuration: number) {
    return this.createNotification({
      type: 'mining_complete',
      title: 'Mining Session Complete',
      message: `Your ${sessionDuration}-hour mining session is complete! Claim your ${reward.toLocaleString()} XNRT reward.`,
      data: { reward, sessionDuration },
      userId,
      priority: 'medium',
      category: 'reward',
    });
  }

  public async notifyReferralEarned(userId: number, amount: number, level: number, referredUser: string) {
    return this.createNotification({
      type: 'referral_earned',
      title: 'Referral Reward',
      message: `You've earned ${amount.toLocaleString()} XNRT from a Level ${level} referral (${referredUser}).`,
      data: { amount, level, referredUser },
      userId,
      priority: 'medium',
      category: 'reward',
    });
  }

  // Get user notifications with pagination
  public async getUserNotifications(userId: number, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const userNotifs = await db
      .select({
        id: notifications.id,
        type: notifications.type,
        title: notifications.title,
        message: notifications.message,
        data: notifications.data,
        priority: notifications.priority,
        category: notifications.category,
        createdAt: notifications.createdAt,
        isRead: userNotifications.isRead,
        readAt: userNotifications.readAt,
      })
      .from(userNotifications)
      .innerJoin(notifications, eq(userNotifications.notificationId, notifications.id))
      .where(eq(userNotifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);

    return userNotifs;
  }

  // Mark notification as read
  public async markAsRead(userId: number, notificationId: number) {
    await db
      .update(userNotifications)
      .set({ 
        isRead: true, 
        readAt: new Date() 
      })
      .where(
        and(
          eq(userNotifications.userId, userId),
          eq(userNotifications.notificationId, notificationId)
        )
      );
  }

  // Mark all notifications as read
  public async markAllAsRead(userId: number) {
    await db
      .update(userNotifications)
      .set({ 
        isRead: true, 
        readAt: new Date() 
      })
      .where(eq(userNotifications.userId, userId));
  }

  // Get unread count
  public async getUnreadCount(userId: number): Promise<number> {
    const result = await db
      .select({ count: db.$count() })
      .from(userNotifications)
      .where(
        and(
          eq(userNotifications.userId, userId),
          eq(userNotifications.isRead, false)
        )
      );

    return result[0]?.count || 0;
  }
}

export const notificationService = new NotificationService();