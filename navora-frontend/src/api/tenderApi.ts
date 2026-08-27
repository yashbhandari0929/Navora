import apiClient from './apiClient';

export const tenderApi = {
  getAll: async () => {
    const response = await apiClient.get('/tenders');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/tenders', data);
    return response.data;
  },
  updateStatus: async (id: string, data: any) => {
    const response = await apiClient.patch(`/tenders/${id}/status`, data);
    return response.data;
  }
};
