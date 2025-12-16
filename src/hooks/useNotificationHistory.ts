import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationHistory {
  id: string;
  title: string;
  body: string;
  data?: any;
  timestamp: number;
  read: boolean;
}

const NOTIFICATIONS_KEY = '@notifications_history';

export const useNotificationHistory = () => {
  const [notifications, setNotifications] = useState<NotificationHistory[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotifications(parsed);
        updateUnreadCount(parsed);
      }
    } catch (error) {
    }
  };

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const updateUnreadCount = (notifs: NotificationHistory[]) => {
    const count = notifs.filter((n) => !n.read).length;
    setUnreadCount(count);
  };

  const addNotification = async (
    notification: Omit<NotificationHistory, 'id' | 'timestamp' | 'read'>
  ) => {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      const current = stored ? JSON.parse(stored) : [];

      const newNotif: NotificationHistory = {
        ...notification,
        id: Date.now().toString(),
        timestamp: Date.now(),
        read: false
      };

      const updated = [newNotif, ...current];
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      setNotifications(updated);
      updateUnreadCount(updated);
    } catch (error) {
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      setNotifications(updated);
      updateUnreadCount(updated);
    } catch (error) {
    }
  };

  const markAllAsRead = async () => {
    try {
      const updated = notifications.map((n) => ({ ...n, read: true }));
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      setNotifications(updated);
      setUnreadCount(0);
    } catch (error) {
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      const updated = notifications.filter((n) => n.id !== id);
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      setNotifications(updated);
      updateUnreadCount(updated);
    } catch (error) {
    }
  };

  const clearAll = async () => {
    try {
      await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
    }
  };

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    refreshNotifications: loadNotifications
  };
};
