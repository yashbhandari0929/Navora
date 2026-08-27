import apiClient from './apiClient';

export const vesselApi = {
  getAll: async () => {
    const response = await apiClient.get('/vessels');
    return response.data;
  }
};
