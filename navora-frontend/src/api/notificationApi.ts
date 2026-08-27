import apiClient from './apiClient';
import { Notification } from '@/types';

export const notificationApi = {
  getAll: async () => {
    const response = await apiClient.get('/notifications');
    return response.data;
  },
  
  create: async (data: Partial<Notification>) => {
    const response = await apiClient.post('/notifications', data);
    return response.data;
  },
  
  markAsRead: async (id: string) => {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },
  
  markAllAsRead: async () => {
    const response = await apiClient.patch('/notifications/read-all');
    return response.data;
  }
};
