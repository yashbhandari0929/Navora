import apiClient from './apiClient';

export const negotiationApi = {
  getAll: async () => {
    const response = await apiClient.get('/negotiations');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/negotiations', data);
    return response.data;
  },
  addMessage: async (id: string, data: any) => {
    const response = await apiClient.post(`/negotiations/${id}/messages`, data);
    return response.data;
  },
  updateStatus: async (id: string, data: any) => {
    const response = await apiClient.patch(`/negotiations/${id}/status`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/negotiations/${id}`);
    return response.data;
  }
};
