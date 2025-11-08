import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

export interface Notification {
  id: string;
  userId: number;
  title: string;
  message: string;
  type: string;
  category: string;
  read: boolean;
  priority?: string;
  data?: any;
  createdAt: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  fetchNotifications: () => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userInfo, token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch notifications function
  const fetchNotifications = useCallback(async () => {
    if (!token || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [token, isLoading]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch('/api/notifications/unread-count', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setUnreadCount(data.data.unreadCount);
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to fetch unread count:', error);
    }
  }, [token]);

  // Mark notification as read
  const markAsRead = useCallback(async (id: string) => {
    if (!token) return;

    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === id ? { ...notif, read: true } : notif
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to mark notification as read:', error);
    }
  }, [token]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!token || notifications.length === 0) return;

    try {
      const unreadNotifications = notifications.filter(n => !n.read);
      
      for (const notification of unreadNotifications) {
        await markAsRead(notification.id);
      }
    } catch (error) {
      console.error('[NotificationContext] Failed to mark all notifications as read:', error);
    }
  }, [token, notifications, markAsRead]);

  // WebSocket connection
  const connectWebSocket = useCallback(() => {
    if (!userInfo?.userId || socket) return;

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/notifications?userId=${userInfo.userId}`;
      
      console.log(`[NotificationContext] Connecting to WebSocket: ${wsUrl}`);
      const newSocket = new WebSocket(wsUrl);
      
      newSocket.onopen = () => {
        console.log('[NotificationContext] WebSocket connected successfully');
      };
      
      newSocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'notification') {
            setNotifications(prev => [data.payload, ...prev]);
            setUnreadCount(prev => prev + 1);
            console.log('[NotificationContext] Received real-time notification:', data.payload);
          }
        } catch (error) {
          console.error('[NotificationContext] Failed to parse WebSocket message:', error);
        }
      };
      
      newSocket.onclose = () => {
        console.log('[NotificationContext] WebSocket disconnected');
        setSocket(null);
      };
      
      newSocket.onerror = (error) => {
        console.error('[NotificationContext] WebSocket error:', error);
        setSocket(null);
      };
      
      setSocket(newSocket);
    } catch (error) {
      console.error('[NotificationContext] Failed to create WebSocket connection:', error);
    }
  }, [userInfo?.userId, socket]);

  // Disconnect WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (socket) {
      socket.close();
      setSocket(null);
    }
  }, [socket]);

  // Initialize notifications when user is authenticated (only once)
  useEffect(() => {
    if (userInfo?.userId && token && !isInitialized) {
      console.log('[NotificationContext] Initializing notifications for user:', userInfo.userId);
      fetchNotifications();
      fetchUnreadCount();
      connectWebSocket();
      setIsInitialized(true);
    } else if (!userInfo?.userId || !token) {
      setNotifications([]);
      setUnreadCount(0);
      disconnectWebSocket();
      setIsInitialized(false);
    }
  }, [userInfo?.userId, token, isInitialized]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnectWebSocket();
    };
  }, []);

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

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};