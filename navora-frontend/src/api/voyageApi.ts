import apiClient from './apiClient';

export const voyageApi = {
  getAll: async () => {
    const response = await apiClient.get('/voyages');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/voyages', data);
    return response.data;
  },
  updateStatus: async (id: string, data: any) => {
    const response = await apiClient.patch(`/voyages/${id}/status`, data);
    return response.data;
  }
};
