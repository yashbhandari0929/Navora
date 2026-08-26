import apiClient from './apiClient';

export const quotationApi = {
  getAll: async () => {
    const response = await apiClient.get('/quotations');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/quotations', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.patch(`/quotations/${id}`, data);
    return response.data;
  },
  selectWinning: async (id: string) => {
    const response = await apiClient.post(`/quotations/${id}/select`);
    return response.data;
  }
};
