import apiClient from './apiClient';

export const rfqApi = {
  getAll: async () => {
    const response = await apiClient.get('/rfqs');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/rfqs/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/rfqs', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.patch(`/rfqs/${id}`, data);
    return response.data;
  }
};
