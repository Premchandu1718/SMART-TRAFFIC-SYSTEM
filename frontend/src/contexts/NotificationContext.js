// frontend/src/contexts/NotificationContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);
export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/citizen/notifications');
      // ApiResponseWrapper wraps every response as { success, data: <body> }, and
      // MyNotificationsResponse itself carries { data: [...], unreadCount } — so
      // the notification list and count are both one level deeper than data.data.
      setNotifications(data.data?.data || []);
      setUnread(data.data?.unreadCount || 0);
    } catch (_) {}
  }, [user]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markAllRead = useCallback(async () => {
    try {
      await api.put('/citizen/notifications/read');
      setUnread(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (_) {}
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications(prev => [notif, ...prev.slice(0, 29)]);
    setUnread(prev => prev + 1);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unread, fetchNotifications, markAllRead, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};
export const useNotifications = () => useContext(NotificationContext);
