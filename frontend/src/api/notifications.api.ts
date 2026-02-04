import axiosInstance from './axios.config';
import type { NotificationListResponse, PaginationParams } from '@/types/api.types';

export const notificationsApi = {
  getAll: (pagination?: PaginationParams): Promise<NotificationListResponse> => {
    return axiosInstance.get('/notifications', { params: pagination });
  },

  markAsRead: (id: string): Promise<void> => {
    return axiosInstance.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: (): Promise<void> => {
    return axiosInstance.post('/notifications/read-all');
  },

  getUnreadCount: (): Promise<{ data: { count: number } }> => {
    return axiosInstance.get('/notifications/unread-count');
  },
};

export const notificationsAPI = notificationsApi;
export default notificationsApi;
