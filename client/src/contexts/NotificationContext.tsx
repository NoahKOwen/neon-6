import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";

interface Notification {
  id: string;
  userId: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'staking' | 'referral' | 'mining' | 'kyc' | 'withdrawal' | 'deposit' | 'admin' | 'system';
  category: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  data?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return context;
};

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const { userInfo, token } = useAuth();

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setNotifications(result.data);
        }
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await fetch('/api/notifications/unread-count', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setUnreadCount(result.data.unreadCount);
        }
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to fetch unread count:', error);
    }
  }, [token]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    if (!token) return;
    
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        // Update local state
        setNotifications(prev => prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, isRead: true }
            : notification
        ));
        
        // Update unread count
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to mark notification as read:', error);
    }
  }, [token]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!token) return;
    
    try {
      const unreadNotifications = notifications.filter(n => !n.isRead);
      
      // Mark each unread notification as read
      await Promise.all(
        unreadNotifications.map(notification => markAsRead(notification.id))
      );
      
      // Update local state
      setNotifications(prev => prev.map(notification => ({ ...notification, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('[NotificationContext] Failed to mark all notifications as read:', error);
    }
  }, [token, notifications, markAsRead]);

  // WebSocket connection
  const connectWebSocket = useCallback(() => {
    if (!userInfo || socket) return;

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/notifications?userId=${userInfo.userId}`;
      
      const newSocket = new WebSocket(wsUrl);
      
      newSocket.onopen = () => {
        console.log('[NotificationContext] WebSocket connected');
        
        // Send authentication after connection
        if (token) {
          newSocket.send(JSON.stringify({
            type: 'auth',
            token: token
          }));
        }
      };
      
      newSocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'notification') {
            // Add new notification to the list
            setNotifications(prev => [data.notification, ...prev]);
            setUnreadCount(prev => prev + 1);
            
            console.log('[NotificationContext] Received real-time notification:', data.notification);
          }
        } catch (error) {
          console.error('[NotificationContext] Failed to parse WebSocket message:', error);
        }
      };
      
      newSocket.onclose = () => {
        console.log('[NotificationContext] WebSocket disconnected');
        setSocket(null);
        
        // Attempt to reconnect after 5 seconds
        setTimeout(() => {
          if (userInfo) {
            connectWebSocket();
          }
        }, 5000);
      };
      
      newSocket.onerror = (error) => {
        console.error('[NotificationContext] WebSocket error:', error);
      };
      
      setSocket(newSocket);
    } catch (error) {
      console.error('[NotificationContext] Failed to create WebSocket connection:', error);
    }
  }, [userInfo, socket, token]);

  // Disconnect WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (socket) {
      socket.close();
      setSocket(null);
    }
  }, [socket]);

  // Initialize notifications when user is authenticated
  useEffect(() => {
    if (userInfo && token) {
      fetchNotifications();
      fetchUnreadCount();
      connectWebSocket();
    } else {
      setNotifications([]);
      setUnreadCount(0);
      disconnectWebSocket();
    }
    
    return () => {
      disconnectWebSocket();
    };
  }, [userInfo, token, fetchNotifications, fetchUnreadCount, connectWebSocket, disconnectWebSocket]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    connectWebSocket,
    disconnectWebSocket
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};