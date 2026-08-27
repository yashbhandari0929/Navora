import apiClient from './apiClient';

export const procurementApi = {
  getAll: async () => {
    const response = await apiClient.get('/procurement-requests');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/procurement-requests/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/procurement-requests', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.patch(`/procurement-requests/${id}`, data);
    return response.data;
  }
};
