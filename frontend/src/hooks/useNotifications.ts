import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import { fetchNotifications, markAsRead, markAllAsRead } from '@/features/notifications/notificationsSlice';
import type { Notification } from '@/types/api.types';

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useNotifications = (): UseNotificationsReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, loading, error } = useSelector(
    (state: RootState) => {
      return state.notifications || { notifications: [], unreadCount: 0, loading: false, error: null };
    }
  );

  useEffect(() => {
    dispatch(fetchNotifications({}));
  }, [dispatch]);

  const refresh = useCallback(() => {
    dispatch(fetchNotifications({}));
  }, [dispatch]);

  const markReadFn = useCallback((id: string) => {
    dispatch(markAsRead(id));
  }, [dispatch]);

  const markAllReadFn = useCallback(() => {
    dispatch(markAllAsRead());
  }, [dispatch]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refresh,
    markRead: markReadFn,
    markAllRead: markAllReadFn,
    markAsRead: markReadFn,
    markAllAsRead: markAllReadFn,
  };
};

export default useNotifications;
