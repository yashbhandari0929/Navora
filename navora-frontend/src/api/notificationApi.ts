import apiClient from './apiClient';
import { Notification } from '@/types';

export const notificationApi = {
  getAll: async () => {
    return apiClient.get('/notifications');
  },
  
  create: async (data: Partial<Notification>) => {
    return apiClient.post('/notifications', data);
  },
  
  markAsRead: async (id: string) => {
    return apiClient.patch(`/notifications/${id}/read`);
  },
  
  markAllAsRead: async () => {
    return apiClient.patch('/notifications/read-all');
  }
};
