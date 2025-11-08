import React, { createContext, useContext, useState } from 'react';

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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = () => {
    console.log('Simple fetchNotifications called');
  };

  const markAsRead = async (id: string) => {
    console.log('Simple markAsRead called with id:', id);
  };

  const markAllAsRead = async () => {
    console.log('Simple markAllAsRead called');
  };

  const connectWebSocket = () => {
    console.log('Simple connectWebSocket called');
  };

  const disconnectWebSocket = () => {
    console.log('Simple disconnectWebSocket called');
  };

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